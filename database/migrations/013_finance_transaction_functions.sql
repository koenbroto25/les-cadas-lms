-- LES CADAS LMS migration 013: finance transaction-safe transitions.
-- Source-only implementation draft. Depends on 012_finance_core and migrations 010/011.
-- Never apply to Neon Production without separate explicit approval and a reviewed rollout.
-- All privileged transitions are atomic SECURITY DEFINER functions. Runtime users receive
-- EXECUTE only; they receive no direct UPDATE/DELETE on payment, approval, expense or ledger rows.

CREATE OR REPLACE FUNCTION public.finance_verify_payment(
  p_transaction_id uuid,
  p_reason text
) RETURNS TABLE(applied boolean, payment_status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_payment public.payment_transactions%ROWTYPE;
  v_student_id uuid;
  v_event_key text;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_transaction_id IS NULL OR p_reason IS NULL
     OR length(trim(p_reason)) NOT BETWEEN 3 AND 500 THEN
    RAISE EXCEPTION 'invalid payment verification payload';
  END IF;

  SELECT * INTO v_payment
  FROM public.payment_transactions
  WHERE id = p_transaction_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found'::text;
    RETURN;
  END IF;

  IF v_payment.status = 'verified' THEN
    RETURN QUERY SELECT false, 'verified'::text;
    RETURN;
  END IF;
  IF v_payment.status <> 'pending_verification'
     OR v_payment.recorded_by = v_actor
     OR v_payment.transaction_kind <> 'receipt' THEN
    RAISE EXCEPTION 'payment cannot be verified';
  END IF;

  UPDATE public.payment_transactions
  SET status = 'verified',
      verified_by = v_actor,
      verification_reason = trim(p_reason),
      verified_at = pg_catalog.now()
  WHERE id = p_transaction_id;

  SELECT student_id INTO v_student_id
  FROM public.payment_invoices
  WHERE id = v_payment.invoice_id;

  INSERT INTO public.finance_cashbook_entries (
    entry_kind, source_kind, source_id, amount_idr, effective_at, posted_by
  ) VALUES (
    'income', 'payment', v_payment.id, v_payment.amount_idr, pg_catalog.now(), v_actor
  )
  ON CONFLICT (source_kind, source_id, entry_kind) DO NOTHING;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.payment.verified', 'payment_transaction', v_payment.id,
    jsonb_build_object('reason', trim(p_reason), 'invoice_id', v_payment.invoice_id)
  );

  v_event_key := 'payment_verified:' || v_payment.id::text;
  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  VALUES (
    v_event_key, v_student_id,
    jsonb_build_object('event', 'payment_verified', 'transaction_id', v_payment.id, 'invoice_id', v_payment.invoice_id)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  SELECT
    v_event_key, psl.guardian_id,
    jsonb_build_object('event', 'payment_verified', 'transaction_id', v_payment.id, 'invoice_id', v_payment.invoice_id)
  FROM public.parent_student_links psl
  WHERE psl.student_id = v_student_id AND psl.status = 'active'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, 'verified'::text;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_decide_expense(
  p_expense_id uuid,
  p_decision text,
  p_reason text
) RETURNS TABLE(applied boolean, expense_status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_expense public.finance_expenses%ROWTYPE;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_expense_id IS NULL OR p_decision IS NULL OR p_decision NOT IN ('approved', 'rejected')
     OR p_reason IS NULL OR length(trim(p_reason)) NOT BETWEEN 3 AND 500 THEN
    RAISE EXCEPTION 'invalid expense decision payload';
  END IF;

  SELECT * INTO v_expense
  FROM public.finance_expenses
  WHERE id = p_expense_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found'::text;
    RETURN;
  END IF;
  IF v_expense.status <> 'pending' THEN
    RETURN QUERY SELECT false, v_expense.status;
    RETURN;
  END IF;
  IF v_expense.requested_by = v_actor THEN
    RAISE EXCEPTION 'self approval is not permitted';
  END IF;

  UPDATE public.finance_expenses
  SET status = p_decision,
      decided_by = v_actor,
      decision_reason = trim(p_reason),
      decided_at = pg_catalog.now()
  WHERE id = p_expense_id;

  IF p_decision = 'approved' THEN
    INSERT INTO public.finance_cashbook_entries (
      entry_kind, source_kind, source_id, amount_idr, effective_at, posted_by
    ) VALUES (
      'expense', 'expense', v_expense.id, v_expense.amount_idr,
      v_expense.expense_date::timestamptz, v_actor
    )
    ON CONFLICT (source_kind, source_id, entry_kind) DO NOTHING;
  END IF;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.expense.' || p_decision, 'finance_expense', v_expense.id,
    jsonb_build_object('reason', trim(p_reason), 'amount_idr', v_expense.amount_idr)
  );

  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  VALUES (
    'expense_decided:' || v_expense.id::text, v_expense.requested_by,
    jsonb_build_object('event', 'expense_decided', 'expense_id', v_expense.id, 'status', p_decision)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, p_decision;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_decide_settings_proposal(
  p_proposal_id uuid,
  p_decision text,
  p_reason text
) RETURNS TABLE(applied boolean, proposal_status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_proposal public.finance_settings_proposals%ROWTYPE;
  v_code text;
  v_name text;
  v_program text;
  v_cycle text;
  v_amount bigint;
  v_version integer;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_proposal_id IS NULL OR p_decision IS NULL OR p_decision NOT IN ('approved', 'rejected', 'changes_requested')
     OR p_reason IS NULL OR length(trim(p_reason)) NOT BETWEEN 3 AND 500 THEN
    RAISE EXCEPTION 'invalid settings decision payload';
  END IF;

  SELECT * INTO v_proposal
  FROM public.finance_settings_proposals
  WHERE id = p_proposal_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found'::text;
    RETURN;
  END IF;
  IF v_proposal.status <> 'pending' THEN
    RETURN QUERY SELECT false, v_proposal.status;
    RETURN;
  END IF;
  IF v_proposal.requested_by = v_actor THEN
    RAISE EXCEPTION 'self approval is not permitted';
  END IF;

  IF p_decision = 'approved' AND v_proposal.proposal_kind <> 'package_create' THEN
    RAISE EXCEPTION 'unsupported package proposal kind';
  END IF;

  IF p_decision = 'approved' AND v_proposal.proposal_kind = 'package_create' THEN
    v_code := v_proposal.payload ->> 'code';
    v_name := v_proposal.payload ->> 'name';
    v_program := v_proposal.payload ->> 'program';
    v_cycle := v_proposal.payload ->> 'billing_cycle';
    IF coalesce(v_proposal.payload ->> 'amount_idr', '') !~ '^[1-9][0-9]{0,11}$'
       OR coalesce(v_proposal.payload ->> 'version', '') <> '1'
       OR v_code IS NULL OR length(trim(v_code)) NOT BETWEEN 2 AND 40
       OR v_name IS NULL OR length(trim(v_name)) NOT BETWEEN 2 AND 160
       OR v_program IS NULL OR v_program NOT IN ('SD', 'SMP', 'TKA', 'special')
       OR v_cycle IS NULL OR v_cycle NOT IN ('monthly', 'quarterly', 'custom') THEN
      RAISE EXCEPTION 'invalid approved package payload';
    END IF;
    v_amount := (v_proposal.payload ->> 'amount_idr')::bigint;
    v_version := (v_proposal.payload ->> 'version')::integer;

    IF v_version <> 1 OR EXISTS (
      SELECT 1 FROM public.finance_packages
      WHERE code = v_code
    ) THEN
      RAISE EXCEPTION 'package code already exists or initial version is invalid';
    END IF;
    INSERT INTO public.finance_packages (
      code, name, program, billing_cycle, amount_idr, version, is_active, created_by
    ) VALUES (
      trim(v_code), trim(v_name), v_program, v_cycle, v_amount, v_version, true, v_actor
    );
  ELSIF p_decision = 'approved' AND v_proposal.proposal_kind = 'billing_policy' THEN
    RAISE EXCEPTION 'billing policy activation is not implemented';
  END IF;

  UPDATE public.finance_settings_proposals
  SET status = p_decision,
      decided_by = v_actor,
      decision_reason = trim(p_reason),
      decided_at = pg_catalog.now()
  WHERE id = p_proposal_id;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.settings.' || p_decision, 'finance_settings_proposal', v_proposal.id,
    jsonb_build_object('reason', trim(p_reason), 'proposal_kind', v_proposal.proposal_kind)
  );

  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  VALUES (
    'settings_decided:' || v_proposal.id::text, v_proposal.requested_by,
    jsonb_build_object('event', 'settings_decided', 'proposal_id', v_proposal.id, 'status', p_decision)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, p_decision;
END;
$function$;


CREATE OR REPLACE FUNCTION public.finance_record_payment(
  p_invoice_id uuid,
  p_amount_idr bigint,
  p_method text,
  p_external_reference text,
  p_idempotency_key text
) RETURNS TABLE(payment_id uuid, payment_status text, replay boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_invoice public.payment_invoices%ROWTYPE;
  v_existing public.payment_transactions%ROWTYPE;
  v_reserved bigint;
  v_payment_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_invoice_id IS NULL OR p_amount_idr IS NULL OR p_amount_idr <= 0
     OR p_method IS NULL OR p_method NOT IN ('cash', 'bank_transfer', 'e_wallet', 'other')
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128
     OR (p_external_reference IS NOT NULL AND length(p_external_reference) > 160) THEN
    RAISE EXCEPTION 'invalid payment payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.payment_transactions
  WHERE recorded_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.invoice_id <> p_invoice_id OR v_existing.amount_idr <> p_amount_idr
       OR v_existing.method <> p_method
       OR v_existing.external_reference IS DISTINCT FROM p_external_reference THEN
      RAISE EXCEPTION 'idempotency key reused with different payload';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  SELECT * INTO v_invoice
  FROM public.payment_invoices
  WHERE id = p_invoice_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invoice not found'; END IF;

  SELECT COALESCE(sum(amount_idr), 0)::bigint INTO v_reserved
  FROM public.payment_transactions
  WHERE invoice_id = p_invoice_id
    AND transaction_kind = 'receipt'
    AND status NOT IN ('rejected', 'voided');
  IF p_amount_idr > v_invoice.total_amount_idr - v_invoice.discount_amount_idr - v_reserved THEN
    RAISE EXCEPTION 'payment exceeds remaining invoice balance';
  END IF;

  INSERT INTO public.payment_transactions (
    invoice_id, amount_idr, transaction_kind, method, external_reference,
    status, recorded_by, idempotency_key
  ) VALUES (
    p_invoice_id, p_amount_idr, 'receipt', p_method, p_external_reference,
    'pending_verification', v_actor, p_idempotency_key
  ) RETURNING id INTO v_payment_id;

  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.payment.recorded', 'payment_transaction', v_payment_id,
    jsonb_build_object('invoice_id', p_invoice_id, 'amount_idr', p_amount_idr));

  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'payment_pending:' || v_payment_id::text, u.id,
    jsonb_build_object('event', 'payment_pending_verification', 'transaction_id', v_payment_id)
  FROM public.app_users u
  WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_payment_id, 'pending_verification'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_issue_invoice(
 p_student_id uuid,p_package_id uuid,p_period_start date,p_period_end date,p_due_at date,
 p_discount_amount_idr bigint,p_idempotency_key text
) RETURNS TABLE(invoice_id uuid,invoice_number text,total_amount_idr bigint,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_package public.finance_packages%ROWTYPE;
 v_existing public.payment_invoices%ROWTYPE; v_snapshot jsonb; v_id uuid; v_number text;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_student_id IS NULL OR p_package_id IS NULL OR p_period_start IS NULL OR p_period_end IS NULL OR p_due_at IS NULL
 OR p_period_end<p_period_start OR p_discount_amount_idr IS NULL OR p_discount_amount_idr<0
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid invoice payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.payment_invoices WHERE issued_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.student_id<>p_student_id OR v_existing.period_start<>p_period_start OR v_existing.period_end<>p_period_end
  OR v_existing.due_at<>p_due_at OR v_existing.discount_amount_idr<>p_discount_amount_idr
  OR v_existing.package_snapshot->>'package_id'<>p_package_id::text THEN RAISE EXCEPTION 'invoice idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.invoice_number,v_existing.total_amount_idr,true; RETURN;
 END IF;
 SELECT * INTO v_package FROM public.finance_packages WHERE id=p_package_id AND is_active=true FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'active package not found'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.app_users WHERE id=p_student_id AND role='student') THEN RAISE EXCEPTION 'student not found'; END IF;
 IF p_discount_amount_idr>=v_package.amount_idr THEN RAISE EXCEPTION 'discount must be lower than package price'; END IF;
 v_snapshot:=jsonb_build_object('package_id',v_package.id,'code',v_package.code,'name',v_package.name,
 'program',v_package.program,'billing_cycle',v_package.billing_cycle,'version',v_package.version,'amount_idr',v_package.amount_idr);
 v_number:='LC-'||to_char(pg_catalog.now() AT TIME ZONE 'UTC','YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 INSERT INTO public.payment_invoices(invoice_number,student_id,package_snapshot,period_start,period_end,total_amount_idr,discount_amount_idr,due_at,issued_by,idempotency_key)
 VALUES(v_number,p_student_id,v_snapshot,p_period_start,p_period_end,v_package.amount_idr,p_discount_amount_idr,p_due_at,v_actor,p_idempotency_key)
 RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.invoice.issued','payment_invoice',v_id,jsonb_build_object('student_id',p_student_id,'package_id',p_package_id,'amount_idr',v_package.amount_idr));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 VALUES('invoice_issued:'||v_id::text,p_student_id,jsonb_build_object('event','invoice_issued','invoice_number',v_number))
 ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,v_number,v_package.amount_idr,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_submit_package_proposal(
  p_proposal_kind text, p_payload jsonb, p_reason text, p_idempotency_key text
) RETURNS TABLE(proposal_id uuid, proposal_status text, replay boolean)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_existing public.finance_settings_proposals%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_proposal_kind IS NULL OR p_proposal_kind <> 'package_create'
     OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
     OR p_reason IS NULL OR length(trim(p_reason)) NOT BETWEEN 3 AND 1000
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN
    RAISE EXCEPTION 'invalid package proposal';
  END IF;
  IF coalesce(p_payload ->> 'amount_idr', '') !~ '^[1-9][0-9]{0,11}$'
     OR coalesce(p_payload ->> 'version', '') <> '1'
     OR length(trim(coalesce(p_payload ->> 'code', ''))) NOT BETWEEN 2 AND 40
     OR length(trim(coalesce(p_payload ->> 'name', ''))) NOT BETWEEN 2 AND 160
     OR coalesce(p_payload ->> 'program', '') NOT IN ('SD', 'SMP', 'TKA', 'special')
     OR coalesce(p_payload ->> 'billing_cycle', '') NOT IN ('monthly', 'quarterly', 'custom') THEN
    RAISE EXCEPTION 'invalid package proposal payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.finance_settings_proposals
  WHERE requested_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.proposal_kind <> p_proposal_kind OR v_existing.payload <> p_payload
       OR v_existing.reason <> trim(p_reason) THEN
      RAISE EXCEPTION 'package proposal idempotency conflict';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  INSERT INTO public.finance_settings_proposals(proposal_kind, payload, reason, requested_by, idempotency_key)
  VALUES (p_proposal_kind, p_payload, trim(p_reason), v_actor, p_idempotency_key)
  RETURNING id INTO v_id;
  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.package.proposed', 'finance_settings_proposal', v_id,
    jsonb_build_object('kind', p_proposal_kind));
  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'package_proposed:' || v_id::text, u.id,
    jsonb_build_object('event', 'package_proposed', 'proposal_id', v_id)
  FROM public.app_users u WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_id, 'pending'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_submit_expense(p_category text,p_description text,p_amount_idr bigint,p_expense_date date,p_payee text,p_idempotency_key text)
RETURNS TABLE(expense_id uuid,expense_status text,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_existing public.finance_expenses%ROWTYPE; v_id uuid;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_category IS NULL OR length(trim(p_category)) NOT BETWEEN 2 AND 80 OR p_description IS NULL
 OR length(trim(p_description)) NOT BETWEEN 3 AND 500 OR p_amount_idr IS NULL OR p_amount_idr<=0
 OR p_expense_date IS NULL OR (p_payee IS NOT NULL AND length(p_payee)>160)
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid expense payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.finance_expenses WHERE requested_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.category<>trim(p_category) OR v_existing.description<>trim(p_description) OR v_existing.amount_idr<>p_amount_idr
  OR v_existing.expense_date<>p_expense_date OR v_existing.payee IS DISTINCT FROM nullif(trim(p_payee),'')
  THEN RAISE EXCEPTION 'expense idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.status,true; RETURN;
 END IF;
 INSERT INTO public.finance_expenses(category,description,amount_idr,expense_date,payee,requested_by,idempotency_key)
 VALUES(trim(p_category),trim(p_description),p_amount_idr,p_expense_date,nullif(trim(p_payee),''),v_actor,p_idempotency_key) RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.expense.proposed','finance_expense',v_id,jsonb_build_object('amount_idr',p_amount_idr,'category',trim(p_category)));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 SELECT 'expense_proposed:'||v_id::text,u.id,jsonb_build_object('event','expense_proposed','expense_id',v_id)
 FROM public.app_users u WHERE u.role='owner' ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,'pending'::text,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_dispatch_notification_outbox(p_limit integer DEFAULT 100)
RETURNS TABLE(processed integer,delivered integer,skipped integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_row record; v_title text; v_message text;
 v_processed integer:=0; v_delivered integer:=0; v_skipped integer:=0;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch size'; END IF;
 FOR v_row IN SELECT o.id,o.event_key,o.recipient_user_id,o.payload FROM public.finance_notification_outbox o
 WHERE o.status='queued' AND o.available_at<=pg_catalog.now() ORDER BY o.id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
  v_processed:=v_processed+1;
  IF EXISTS(SELECT 1 FROM public.finance_notification_preferences p WHERE p.user_id=v_row.recipient_user_id AND p.in_app_enabled=false) THEN
   UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
   v_skipped:=v_skipped+1;
   CONTINUE;
  END IF;
  v_title:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan baru' WHEN 'payment_pending_verification' THEN 'Pembayaran menunggu verifikasi'
   WHEN 'payment_verified' THEN 'Pembayaran terverifikasi' WHEN 'payment_rejected' THEN 'Pembayaran ditolak' WHEN 'expense_proposed' THEN 'Pengajuan pengeluaran'
   WHEN 'expense_decided' THEN 'Keputusan pengeluaran' WHEN 'package_proposed' THEN 'Pengajuan perubahan paket'
   WHEN 'settings_decided' THEN 'Keputusan perubahan paket' ELSE 'Pembaruan keuangan' END;
  v_message:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan '||coalesce(v_row.payload->>'invoice_number','baru')||' telah diterbitkan.'
   WHEN 'payment_pending_verification' THEN 'Ada pembayaran yang menunggu pemeriksaan Owner.'
   WHEN 'payment_verified' THEN 'Pembayaran untuk tagihan Anda telah diverifikasi.'
   WHEN 'payment_rejected' THEN 'Pembayaran Anda ditolak. Silakan periksa alasan penolakan pada Admin.'
   WHEN 'expense_proposed' THEN 'Admin mengajukan pengeluaran untuk ditinjau.'
   WHEN 'expense_decided' THEN 'Pengajuan pengeluaran telah diputuskan: '||coalesce(v_row.payload->>'status','updated')||'.'
   WHEN 'package_proposed' THEN 'Admin mengajukan perubahan paket untuk ditinjau.'
   WHEN 'settings_decided' THEN 'Pengajuan perubahan paket telah diputuskan.'
   ELSE 'Ada pembaruan pada modul keuangan.' END;
  INSERT INTO public.finance_notifications(recipient_user_id,event_key,title,message)
  VALUES(v_row.recipient_user_id,v_row.event_key,v_title,v_message) ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
  UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
  v_delivered:=v_delivered+1;
 END LOOP;
 RETURN QUERY SELECT v_processed,v_delivered,v_skipped;
END; $function$;

REVOKE ALL ON FUNCTION public.finance_verify_payment(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_expense(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_dispatch_notification_outbox(integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.finance_verify_payment(uuid, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_expense(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_dispatch_notification_outbox(integer) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('013_finance_transaction_functions', 'Atomic Finance issuance, proposals, approvals, cashbook and in-app outbox transitions')
ON CONFLICT (version) DO NOTHING;

       OR coalesce(v_proposal.payload ->> 'version', '') <> '1'
       OR v_code IS NULL OR length(trim(v_code)) NOT BETWEEN 2 AND 40
       OR v_name IS NULL OR length(trim(v_name)) NOT BETWEEN 2 AND 160
       OR v_program IS NULL OR v_program NOT IN ('SD', 'SMP', 'TKA', 'special')
       OR v_cycle IS NULL OR v_cycle NOT IN ('monthly', 'quarterly', 'custom') THEN
      RAISE EXCEPTION 'invalid approved package payload';
    END IF;
    v_amount := (v_proposal.payload ->> 'amount_idr')::bigint;
    v_version := (v_proposal.payload ->> 'version')::integer;

    IF EXISTS (
      SELECT 1 FROM public.finance_packages
      WHERE code = v_code AND version = v_version
    ) THEN
      RAISE EXCEPTION 'package version already exists';
    END IF;

    UPDATE public.finance_packages SET is_active = false WHERE code = v_code;
    INSERT INTO public.finance_packages (
      code, name, program, billing_cycle, amount_idr, version, is_active, created_by
    ) VALUES (
      trim(v_code), trim(v_name), v_program, v_cycle, v_amount, v_version, true, v_actor
    );
  ELSIF p_decision = 'approved' AND v_proposal.proposal_kind = 'billing_policy' THEN
    RAISE EXCEPTION 'billing policy activation is not implemented';
  END IF;

  UPDATE public.finance_settings_proposals
  SET status = p_decision,
      decided_by = v_actor,
      decision_reason = trim(p_reason),
      decided_at = pg_catalog.now()
  WHERE id = p_proposal_id;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.settings.' || p_decision, 'finance_settings_proposal', v_proposal.id,
    jsonb_build_object('reason', trim(p_reason), 'proposal_kind', v_proposal.proposal_kind)
  );

  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  VALUES (
    'settings_decided:' || v_proposal.id::text, v_proposal.requested_by,
    jsonb_build_object('event', 'settings_decided', 'proposal_id', v_proposal.id, 'status', p_decision)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, p_decision;
END;
$function$;


CREATE OR REPLACE FUNCTION public.finance_record_payment(
  p_invoice_id uuid,
  p_amount_idr bigint,
  p_method text,
  p_external_reference text,
  p_idempotency_key text
) RETURNS TABLE(payment_id uuid, payment_status text, replay boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_invoice public.payment_invoices%ROWTYPE;
  v_existing public.payment_transactions%ROWTYPE;
  v_reserved bigint;
  v_payment_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_invoice_id IS NULL OR p_amount_idr IS NULL OR p_amount_idr <= 0
     OR p_method IS NULL OR p_method NOT IN ('cash', 'bank_transfer', 'e_wallet', 'other')
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128
     OR (p_external_reference IS NOT NULL AND length(p_external_reference) > 160) THEN
    RAISE EXCEPTION 'invalid payment payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.payment_transactions
  WHERE recorded_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.invoice_id <> p_invoice_id OR v_existing.amount_idr <> p_amount_idr
       OR v_existing.method <> p_method
       OR v_existing.external_reference IS DISTINCT FROM p_external_reference THEN
      RAISE EXCEPTION 'idempotency key reused with different payload';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  SELECT * INTO v_invoice
  FROM public.payment_invoices
  WHERE id = p_invoice_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invoice not found'; END IF;

  SELECT COALESCE(sum(amount_idr), 0)::bigint INTO v_reserved
  FROM public.payment_transactions
  WHERE invoice_id = p_invoice_id
    AND transaction_kind = 'receipt'
    AND status NOT IN ('rejected', 'voided');
  IF p_amount_idr > v_invoice.total_amount_idr - v_invoice.discount_amount_idr - v_reserved THEN
    RAISE EXCEPTION 'payment exceeds remaining invoice balance';
  END IF;

  INSERT INTO public.payment_transactions (
    invoice_id, amount_idr, transaction_kind, method, external_reference,
    status, recorded_by, idempotency_key
  ) VALUES (
    p_invoice_id, p_amount_idr, 'receipt', p_method, p_external_reference,
    'pending_verification', v_actor, p_idempotency_key
  ) RETURNING id INTO v_payment_id;

  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.payment.recorded', 'payment_transaction', v_payment_id,
    jsonb_build_object('invoice_id', p_invoice_id, 'amount_idr', p_amount_idr));

  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'payment_pending:' || v_payment_id::text, u.id,
    jsonb_build_object('event', 'payment_pending_verification', 'transaction_id', v_payment_id)
  FROM public.app_users u
  WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_payment_id, 'pending_verification'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_issue_invoice(
 p_student_id uuid,p_package_id uuid,p_period_start date,p_period_end date,p_due_at date,
 p_discount_amount_idr bigint,p_idempotency_key text
) RETURNS TABLE(invoice_id uuid,invoice_number text,total_amount_idr bigint,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_package public.finance_packages%ROWTYPE;
 v_existing public.payment_invoices%ROWTYPE; v_snapshot jsonb; v_id uuid; v_number text;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_student_id IS NULL OR p_package_id IS NULL OR p_period_start IS NULL OR p_period_end IS NULL OR p_due_at IS NULL
 OR p_period_end<p_period_start OR p_discount_amount_idr IS NULL OR p_discount_amount_idr<0
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid invoice payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.payment_invoices WHERE issued_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.student_id<>p_student_id OR v_existing.period_start<>p_period_start OR v_existing.period_end<>p_period_end
  OR v_existing.due_at<>p_due_at OR v_existing.discount_amount_idr<>p_discount_amount_idr
  OR v_existing.package_snapshot->>'package_id'<>p_package_id::text THEN RAISE EXCEPTION 'invoice idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.invoice_number,v_existing.total_amount_idr,true; RETURN;
 END IF;
 SELECT * INTO v_package FROM public.finance_packages WHERE id=p_package_id AND is_active=true FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'active package not found'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.app_users WHERE id=p_student_id AND role='student') THEN RAISE EXCEPTION 'student not found'; END IF;
 IF p_discount_amount_idr>=v_package.amount_idr THEN RAISE EXCEPTION 'discount must be lower than package price'; END IF;
 v_snapshot:=jsonb_build_object('package_id',v_package.id,'code',v_package.code,'name',v_package.name,
 'program',v_package.program,'billing_cycle',v_package.billing_cycle,'version',v_package.version,'amount_idr',v_package.amount_idr);
 v_number:='LC-'||to_char(pg_catalog.now() AT TIME ZONE 'UTC','YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 INSERT INTO public.payment_invoices(invoice_number,student_id,package_snapshot,period_start,period_end,total_amount_idr,discount_amount_idr,due_at,issued_by,idempotency_key)
 VALUES(v_number,p_student_id,v_snapshot,p_period_start,p_period_end,v_package.amount_idr,p_discount_amount_idr,p_due_at,v_actor,p_idempotency_key)
 RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.invoice.issued','payment_invoice',v_id,jsonb_build_object('student_id',p_student_id,'package_id',p_package_id,'amount_idr',v_package.amount_idr));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 VALUES('invoice_issued:'||v_id::text,p_student_id,jsonb_build_object('event','invoice_issued','invoice_number',v_number))
 ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,v_number,v_package.amount_idr,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_submit_package_proposal(
  p_proposal_kind text, p_payload jsonb, p_reason text, p_idempotency_key text
) RETURNS TABLE(proposal_id uuid, proposal_status text, replay boolean)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_existing public.finance_settings_proposals%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_proposal_kind IS NULL OR p_proposal_kind <> 'package_create'
     OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
     OR p_reason IS NULL OR length(trim(p_reason)) NOT BETWEEN 3 AND 1000
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN
    RAISE EXCEPTION 'invalid package proposal';
  END IF;
  IF coalesce(p_payload ->> 'amount_idr', '') !~ '^[1-9][0-9]{0,11}$'
     OR coalesce(p_payload ->> 'version', '') !~ '^[1-9][0-9]{0,5}$'
     OR length(trim(coalesce(p_payload ->> 'code', ''))) NOT BETWEEN 2 AND 40
     OR length(trim(coalesce(p_payload ->> 'name', ''))) NOT BETWEEN 2 AND 160
     OR coalesce(p_payload ->> 'program', '') NOT IN ('SD', 'SMP', 'TKA', 'special')
     OR coalesce(p_payload ->> 'billing_cycle', '') NOT IN ('monthly', 'quarterly', 'custom') THEN
    RAISE EXCEPTION 'invalid package proposal payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.finance_settings_proposals
  WHERE requested_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.proposal_kind <> p_proposal_kind OR v_existing.payload <> p_payload
       OR v_existing.reason <> trim(p_reason) THEN
      RAISE EXCEPTION 'package proposal idempotency conflict';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  INSERT INTO public.finance_settings_proposals(proposal_kind, payload, reason, requested_by, idempotency_key)
  VALUES (p_proposal_kind, p_payload, trim(p_reason), v_actor, p_idempotency_key)
  RETURNING id INTO v_id;
  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.package.proposed', 'finance_settings_proposal', v_id,
    jsonb_build_object('kind', p_proposal_kind));
  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'package_proposed:' || v_id::text, u.id,
    jsonb_build_object('event', 'package_proposed', 'proposal_id', v_id)
  FROM public.app_users u WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_id, 'pending'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_submit_expense(p_category text,p_description text,p_amount_idr bigint,p_expense_date date,p_payee text,p_idempotency_key text)
RETURNS TABLE(expense_id uuid,expense_status text,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_existing public.finance_expenses%ROWTYPE; v_id uuid;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_category IS NULL OR length(trim(p_category)) NOT BETWEEN 2 AND 80 OR p_description IS NULL
 OR length(trim(p_description)) NOT BETWEEN 3 AND 500 OR p_amount_idr IS NULL OR p_amount_idr<=0
 OR p_expense_date IS NULL OR (p_payee IS NOT NULL AND length(p_payee)>160)
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid expense payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.finance_expenses WHERE requested_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.category<>trim(p_category) OR v_existing.description<>trim(p_description) OR v_existing.amount_idr<>p_amount_idr
  OR v_existing.expense_date<>p_expense_date OR v_existing.payee IS DISTINCT FROM nullif(trim(p_payee),'')
  THEN RAISE EXCEPTION 'expense idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.status,true; RETURN;
 END IF;
 INSERT INTO public.finance_expenses(category,description,amount_idr,expense_date,payee,requested_by,idempotency_key)
 VALUES(trim(p_category),trim(p_description),p_amount_idr,p_expense_date,nullif(trim(p_payee),''),v_actor,p_idempotency_key) RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.expense.proposed','finance_expense',v_id,jsonb_build_object('amount_idr',p_amount_idr,'category',trim(p_category)));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 SELECT 'expense_proposed:'||v_id::text,u.id,jsonb_build_object('event','expense_proposed','expense_id',v_id)
 FROM public.app_users u WHERE u.role='owner' ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,'pending'::text,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_dispatch_notification_outbox(p_limit integer DEFAULT 100)
RETURNS TABLE(processed integer,delivered integer,skipped integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_row record; v_title text; v_message text;
 v_processed integer:=0; v_delivered integer:=0; v_skipped integer:=0;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch size'; END IF;
 FOR v_row IN SELECT o.id,o.event_key,o.recipient_user_id,o.payload FROM public.finance_notification_outbox o
 WHERE o.status='queued' AND o.available_at<=pg_catalog.now() ORDER BY o.id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
  v_processed:=v_processed+1;
  IF EXISTS(SELECT 1 FROM public.finance_notification_preferences p WHERE p.user_id=v_row.recipient_user_id AND p.in_app_enabled=false) THEN
   UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
   v_skipped:=v_skipped+1;
   CONTINUE;
  END IF;
  v_title:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan baru' WHEN 'payment_pending_verification' THEN 'Pembayaran menunggu verifikasi'
   WHEN 'payment_verified' THEN 'Pembayaran terverifikasi' WHEN 'payment_rejected' THEN 'Pembayaran ditolak' WHEN 'expense_proposed' THEN 'Pengajuan pengeluaran'
   WHEN 'expense_decided' THEN 'Keputusan pengeluaran' WHEN 'package_proposed' THEN 'Pengajuan perubahan paket'
   WHEN 'settings_decided' THEN 'Keputusan perubahan paket' ELSE 'Pembaruan keuangan' END;
  v_message:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan '||coalesce(v_row.payload->>'invoice_number','baru')||' telah diterbitkan.'
   WHEN 'payment_pending_verification' THEN 'Ada pembayaran yang menunggu pemeriksaan Owner.'
   WHEN 'payment_verified' THEN 'Pembayaran untuk tagihan Anda telah diverifikasi.'
   WHEN 'payment_rejected' THEN 'Pembayaran Anda ditolak. Silakan periksa alasan penolakan pada Admin.'
   WHEN 'expense_proposed' THEN 'Admin mengajukan pengeluaran untuk ditinjau.'
   WHEN 'expense_decided' THEN 'Pengajuan pengeluaran telah diputuskan: '||coalesce(v_row.payload->>'status','updated')||'.'
   WHEN 'package_proposed' THEN 'Admin mengajukan perubahan paket untuk ditinjau.'
   WHEN 'settings_decided' THEN 'Pengajuan perubahan paket telah diputuskan.'
   ELSE 'Ada pembaruan pada modul keuangan.' END;
  INSERT INTO public.finance_notifications(recipient_user_id,event_key,title,message)
  VALUES(v_row.recipient_user_id,v_row.event_key,v_title,v_message) ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
  UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
  v_delivered:=v_delivered+1;
 END LOOP;
 RETURN QUERY SELECT v_processed,v_delivered,v_skipped;
END; $function$;

REVOKE ALL ON FUNCTION public.finance_verify_payment(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_expense(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_dispatch_notification_outbox(integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.finance_verify_payment(uuid, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_expense(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_dispatch_notification_outbox(integer) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('013_finance_transaction_functions', 'Atomic Finance issuance, proposals, approvals, cashbook and in-app outbox transitions')
ON CONFLICT (version) DO NOTHING;

     OR coalesce(p_payload ->> 'version', '') <> '1'
     OR length(trim(coalesce(p_payload ->> 'code', ''))) NOT BETWEEN 2 AND 40
     OR length(trim(coalesce(p_payload ->> 'name', ''))) NOT BETWEEN 2 AND 160
     OR coalesce(p_payload ->> 'program', '') NOT IN ('SD', 'SMP', 'TKA', 'special')
     OR coalesce(p_payload ->> 'billing_cycle', '') NOT IN ('monthly', 'quarterly', 'custom') THEN
    RAISE EXCEPTION 'invalid package proposal payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.finance_settings_proposals
  WHERE requested_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.proposal_kind <> p_proposal_kind OR v_existing.payload <> p_payload
       OR v_existing.reason <> trim(p_reason) THEN
      RAISE EXCEPTION 'package proposal idempotency conflict';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  INSERT INTO public.finance_settings_proposals(proposal_kind, payload, reason, requested_by, idempotency_key)
  VALUES (p_proposal_kind, p_payload, trim(p_reason), v_actor, p_idempotency_key)
  RETURNING id INTO v_id;
  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.package.proposed', 'finance_settings_proposal', v_id,
    jsonb_build_object('kind', p_proposal_kind));
  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'package_proposed:' || v_id::text, u.id,
    jsonb_build_object('event', 'package_proposed', 'proposal_id', v_id)
  FROM public.app_users u WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_id, 'pending'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_submit_expense(p_category text,p_description text,p_amount_idr bigint,p_expense_date date,p_payee text,p_idempotency_key text)
RETURNS TABLE(expense_id uuid,expense_status text,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_existing public.finance_expenses%ROWTYPE; v_id uuid;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_category IS NULL OR length(trim(p_category)) NOT BETWEEN 2 AND 80 OR p_description IS NULL
 OR length(trim(p_description)) NOT BETWEEN 3 AND 500 OR p_amount_idr IS NULL OR p_amount_idr<=0
 OR p_expense_date IS NULL OR (p_payee IS NOT NULL AND length(p_payee)>160)
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid expense payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.finance_expenses WHERE requested_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.category<>trim(p_category) OR v_existing.description<>trim(p_description) OR v_existing.amount_idr<>p_amount_idr
  OR v_existing.expense_date<>p_expense_date OR v_existing.payee IS DISTINCT FROM nullif(trim(p_payee),'')
  THEN RAISE EXCEPTION 'expense idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.status,true; RETURN;
 END IF;
 INSERT INTO public.finance_expenses(category,description,amount_idr,expense_date,payee,requested_by,idempotency_key)
 VALUES(trim(p_category),trim(p_description),p_amount_idr,p_expense_date,nullif(trim(p_payee),''),v_actor,p_idempotency_key) RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.expense.proposed','finance_expense',v_id,jsonb_build_object('amount_idr',p_amount_idr,'category',trim(p_category)));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 SELECT 'expense_proposed:'||v_id::text,u.id,jsonb_build_object('event','expense_proposed','expense_id',v_id)
 FROM public.app_users u WHERE u.role='owner' ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,'pending'::text,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_dispatch_notification_outbox(p_limit integer DEFAULT 100)
RETURNS TABLE(processed integer,delivered integer,skipped integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_row record; v_title text; v_message text;
 v_processed integer:=0; v_delivered integer:=0; v_skipped integer:=0;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch size'; END IF;
 FOR v_row IN SELECT o.id,o.event_key,o.recipient_user_id,o.payload FROM public.finance_notification_outbox o
 WHERE o.status='queued' AND o.available_at<=pg_catalog.now() ORDER BY o.id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
  v_processed:=v_processed+1;
  IF EXISTS(SELECT 1 FROM public.finance_notification_preferences p WHERE p.user_id=v_row.recipient_user_id AND p.in_app_enabled=false) THEN
   UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
   v_skipped:=v_skipped+1;
   CONTINUE;
  END IF;
  v_title:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan baru' WHEN 'payment_pending_verification' THEN 'Pembayaran menunggu verifikasi'
   WHEN 'payment_verified' THEN 'Pembayaran terverifikasi' WHEN 'payment_rejected' THEN 'Pembayaran ditolak' WHEN 'expense_proposed' THEN 'Pengajuan pengeluaran'
   WHEN 'expense_decided' THEN 'Keputusan pengeluaran' WHEN 'package_proposed' THEN 'Pengajuan perubahan paket'
   WHEN 'settings_decided' THEN 'Keputusan perubahan paket' ELSE 'Pembaruan keuangan' END;
  v_message:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan '||coalesce(v_row.payload->>'invoice_number','baru')||' telah diterbitkan.'
   WHEN 'payment_pending_verification' THEN 'Ada pembayaran yang menunggu pemeriksaan Owner.'
   WHEN 'payment_verified' THEN 'Pembayaran untuk tagihan Anda telah diverifikasi.'
   WHEN 'payment_rejected' THEN 'Pembayaran Anda ditolak. Silakan periksa alasan penolakan pada Admin.'
   WHEN 'expense_proposed' THEN 'Admin mengajukan pengeluaran untuk ditinjau.'
   WHEN 'expense_decided' THEN 'Pengajuan pengeluaran telah diputuskan: '||coalesce(v_row.payload->>'status','updated')||'.'
   WHEN 'package_proposed' THEN 'Admin mengajukan perubahan paket untuk ditinjau.'
   WHEN 'settings_decided' THEN 'Pengajuan perubahan paket telah diputuskan.'
   ELSE 'Ada pembaruan pada modul keuangan.' END;
  INSERT INTO public.finance_notifications(recipient_user_id,event_key,title,message)
  VALUES(v_row.recipient_user_id,v_row.event_key,v_title,v_message) ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
  UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
  v_delivered:=v_delivered+1;
 END LOOP;
 RETURN QUERY SELECT v_processed,v_delivered,v_skipped;
END; $function$;

REVOKE ALL ON FUNCTION public.finance_verify_payment(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_expense(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_dispatch_notification_outbox(integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.finance_verify_payment(uuid, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_expense(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_dispatch_notification_outbox(integer) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('013_finance_transaction_functions', 'Atomic Finance issuance, proposals, approvals, cashbook and in-app outbox transitions')
ON CONFLICT (version) DO NOTHING;

       OR coalesce(v_proposal.payload ->> 'version', '') <> '1'
       OR v_code IS NULL OR length(trim(v_code)) NOT BETWEEN 2 AND 40
       OR v_name IS NULL OR length(trim(v_name)) NOT BETWEEN 2 AND 160
       OR v_program IS NULL OR v_program NOT IN ('SD', 'SMP', 'TKA', 'special')
       OR v_cycle IS NULL OR v_cycle NOT IN ('monthly', 'quarterly', 'custom') THEN
      RAISE EXCEPTION 'invalid approved package payload';
    END IF;
    v_amount := (v_proposal.payload ->> 'amount_idr')::bigint;
    v_version := (v_proposal.payload ->> 'version')::integer;

    IF EXISTS (
      SELECT 1 FROM public.finance_packages
      WHERE code = v_code AND version = v_version
    ) THEN
      RAISE EXCEPTION 'package version already exists';
    END IF;

    UPDATE public.finance_packages SET is_active = false WHERE code = v_code;
    INSERT INTO public.finance_packages (
      code, name, program, billing_cycle, amount_idr, version, is_active, created_by
    ) VALUES (
      trim(v_code), trim(v_name), v_program, v_cycle, v_amount, v_version, true, v_actor
    );
  ELSIF p_decision = 'approved' AND v_proposal.proposal_kind = 'billing_policy' THEN
    RAISE EXCEPTION 'billing policy activation is not implemented';
  END IF;

  UPDATE public.finance_settings_proposals
  SET status = p_decision,
      decided_by = v_actor,
      decision_reason = trim(p_reason),
      decided_at = pg_catalog.now()
  WHERE id = p_proposal_id;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.settings.' || p_decision, 'finance_settings_proposal', v_proposal.id,
    jsonb_build_object('reason', trim(p_reason), 'proposal_kind', v_proposal.proposal_kind)
  );

  INSERT INTO public.finance_notification_outbox (event_key, recipient_user_id, payload)
  VALUES (
    'settings_decided:' || v_proposal.id::text, v_proposal.requested_by,
    jsonb_build_object('event', 'settings_decided', 'proposal_id', v_proposal.id, 'status', p_decision)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, p_decision;
END;
$function$;


CREATE OR REPLACE FUNCTION public.finance_record_payment(
  p_invoice_id uuid,
  p_amount_idr bigint,
  p_method text,
  p_external_reference text,
  p_idempotency_key text
) RETURNS TABLE(payment_id uuid, payment_status text, replay boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_invoice public.payment_invoices%ROWTYPE;
  v_existing public.payment_transactions%ROWTYPE;
  v_reserved bigint;
  v_payment_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_invoice_id IS NULL OR p_amount_idr IS NULL OR p_amount_idr <= 0
     OR p_method IS NULL OR p_method NOT IN ('cash', 'bank_transfer', 'e_wallet', 'other')
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128
     OR (p_external_reference IS NOT NULL AND length(p_external_reference) > 160) THEN
    RAISE EXCEPTION 'invalid payment payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.payment_transactions
  WHERE recorded_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.invoice_id <> p_invoice_id OR v_existing.amount_idr <> p_amount_idr
       OR v_existing.method <> p_method
       OR v_existing.external_reference IS DISTINCT FROM p_external_reference THEN
      RAISE EXCEPTION 'idempotency key reused with different payload';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  SELECT * INTO v_invoice
  FROM public.payment_invoices
  WHERE id = p_invoice_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invoice not found'; END IF;

  SELECT COALESCE(sum(amount_idr), 0)::bigint INTO v_reserved
  FROM public.payment_transactions
  WHERE invoice_id = p_invoice_id
    AND transaction_kind = 'receipt'
    AND status NOT IN ('rejected', 'voided');
  IF p_amount_idr > v_invoice.total_amount_idr - v_invoice.discount_amount_idr - v_reserved THEN
    RAISE EXCEPTION 'payment exceeds remaining invoice balance';
  END IF;

  INSERT INTO public.payment_transactions (
    invoice_id, amount_idr, transaction_kind, method, external_reference,
    status, recorded_by, idempotency_key
  ) VALUES (
    p_invoice_id, p_amount_idr, 'receipt', p_method, p_external_reference,
    'pending_verification', v_actor, p_idempotency_key
  ) RETURNING id INTO v_payment_id;

  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.payment.recorded', 'payment_transaction', v_payment_id,
    jsonb_build_object('invoice_id', p_invoice_id, 'amount_idr', p_amount_idr));

  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'payment_pending:' || v_payment_id::text, u.id,
    jsonb_build_object('event', 'payment_pending_verification', 'transaction_id', v_payment_id)
  FROM public.app_users u
  WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_payment_id, 'pending_verification'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_issue_invoice(
 p_student_id uuid,p_package_id uuid,p_period_start date,p_period_end date,p_due_at date,
 p_discount_amount_idr bigint,p_idempotency_key text
) RETURNS TABLE(invoice_id uuid,invoice_number text,total_amount_idr bigint,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_package public.finance_packages%ROWTYPE;
 v_existing public.payment_invoices%ROWTYPE; v_snapshot jsonb; v_id uuid; v_number text;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_student_id IS NULL OR p_package_id IS NULL OR p_period_start IS NULL OR p_period_end IS NULL OR p_due_at IS NULL
 OR p_period_end<p_period_start OR p_discount_amount_idr IS NULL OR p_discount_amount_idr<0
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid invoice payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.payment_invoices WHERE issued_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.student_id<>p_student_id OR v_existing.period_start<>p_period_start OR v_existing.period_end<>p_period_end
  OR v_existing.due_at<>p_due_at OR v_existing.discount_amount_idr<>p_discount_amount_idr
  OR v_existing.package_snapshot->>'package_id'<>p_package_id::text THEN RAISE EXCEPTION 'invoice idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.invoice_number,v_existing.total_amount_idr,true; RETURN;
 END IF;
 SELECT * INTO v_package FROM public.finance_packages WHERE id=p_package_id AND is_active=true FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'active package not found'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.app_users WHERE id=p_student_id AND role='student') THEN RAISE EXCEPTION 'student not found'; END IF;
 IF p_discount_amount_idr>=v_package.amount_idr THEN RAISE EXCEPTION 'discount must be lower than package price'; END IF;
 v_snapshot:=jsonb_build_object('package_id',v_package.id,'code',v_package.code,'name',v_package.name,
 'program',v_package.program,'billing_cycle',v_package.billing_cycle,'version',v_package.version,'amount_idr',v_package.amount_idr);
 v_number:='LC-'||to_char(pg_catalog.now() AT TIME ZONE 'UTC','YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 INSERT INTO public.payment_invoices(invoice_number,student_id,package_snapshot,period_start,period_end,total_amount_idr,discount_amount_idr,due_at,issued_by,idempotency_key)
 VALUES(v_number,p_student_id,v_snapshot,p_period_start,p_period_end,v_package.amount_idr,p_discount_amount_idr,p_due_at,v_actor,p_idempotency_key)
 RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.invoice.issued','payment_invoice',v_id,jsonb_build_object('student_id',p_student_id,'package_id',p_package_id,'amount_idr',v_package.amount_idr));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 VALUES('invoice_issued:'||v_id::text,p_student_id,jsonb_build_object('event','invoice_issued','invoice_number',v_number))
 ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,v_number,v_package.amount_idr,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_submit_package_proposal(
  p_proposal_kind text, p_payload jsonb, p_reason text, p_idempotency_key text
) RETURNS TABLE(proposal_id uuid, proposal_status text, replay boolean)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_actor uuid := public.app_current_user_id();
  v_existing public.finance_settings_proposals%ROWTYPE;
  v_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_proposal_kind IS NULL OR p_proposal_kind <> 'package_create'
     OR p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object'
     OR p_reason IS NULL OR length(trim(p_reason)) NOT BETWEEN 3 AND 1000
     OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN
    RAISE EXCEPTION 'invalid package proposal';
  END IF;
  IF coalesce(p_payload ->> 'amount_idr', '') !~ '^[1-9][0-9]{0,11}$'
     OR coalesce(p_payload ->> 'version', '') !~ '^[1-9][0-9]{0,5}$'
     OR length(trim(coalesce(p_payload ->> 'code', ''))) NOT BETWEEN 2 AND 40
     OR length(trim(coalesce(p_payload ->> 'name', ''))) NOT BETWEEN 2 AND 160
     OR coalesce(p_payload ->> 'program', '') NOT IN ('SD', 'SMP', 'TKA', 'special')
     OR coalesce(p_payload ->> 'billing_cycle', '') NOT IN ('monthly', 'quarterly', 'custom') THEN
    RAISE EXCEPTION 'invalid package proposal payload';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.finance_settings_proposals
  WHERE requested_by = v_actor AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    IF v_existing.proposal_kind <> p_proposal_kind OR v_existing.payload <> p_payload
       OR v_existing.reason <> trim(p_reason) THEN
      RAISE EXCEPTION 'package proposal idempotency conflict';
    END IF;
    RETURN QUERY SELECT v_existing.id, v_existing.status, true;
    RETURN;
  END IF;

  INSERT INTO public.finance_settings_proposals(proposal_kind, payload, reason, requested_by, idempotency_key)
  VALUES (p_proposal_kind, p_payload, trim(p_reason), v_actor, p_idempotency_key)
  RETURNING id INTO v_id;
  INSERT INTO public.finance_audit_events(actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_actor, 'finance.package.proposed', 'finance_settings_proposal', v_id,
    jsonb_build_object('kind', p_proposal_kind));
  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT 'package_proposed:' || v_id::text, u.id,
    jsonb_build_object('event', 'package_proposed', 'proposal_id', v_id)
  FROM public.app_users u WHERE u.role = 'owner'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT v_id, 'pending'::text, false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finance_submit_expense(p_category text,p_description text,p_amount_idr bigint,p_expense_date date,p_payee text,p_idempotency_key text)
RETURNS TABLE(expense_id uuid,expense_status text,replay boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_existing public.finance_expenses%ROWTYPE; v_id uuid;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'admin' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_category IS NULL OR length(trim(p_category)) NOT BETWEEN 2 AND 80 OR p_description IS NULL
 OR length(trim(p_description)) NOT BETWEEN 3 AND 500 OR p_amount_idr IS NULL OR p_amount_idr<=0
 OR p_expense_date IS NULL OR (p_payee IS NOT NULL AND length(p_payee)>160)
 OR p_idempotency_key IS NULL OR length(p_idempotency_key) NOT BETWEEN 16 AND 128 THEN RAISE EXCEPTION 'invalid expense payload'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_actor::text || ':' || p_idempotency_key, 0));
 SELECT * INTO v_existing FROM public.finance_expenses WHERE requested_by=v_actor AND idempotency_key=p_idempotency_key;
 IF FOUND THEN
  IF v_existing.category<>trim(p_category) OR v_existing.description<>trim(p_description) OR v_existing.amount_idr<>p_amount_idr
  OR v_existing.expense_date<>p_expense_date OR v_existing.payee IS DISTINCT FROM nullif(trim(p_payee),'')
  THEN RAISE EXCEPTION 'expense idempotency conflict'; END IF;
  RETURN QUERY SELECT v_existing.id,v_existing.status,true; RETURN;
 END IF;
 INSERT INTO public.finance_expenses(category,description,amount_idr,expense_date,payee,requested_by,idempotency_key)
 VALUES(trim(p_category),trim(p_description),p_amount_idr,p_expense_date,nullif(trim(p_payee),''),v_actor,p_idempotency_key) RETURNING id INTO v_id;
 INSERT INTO public.finance_audit_events(actor_user_id,action,entity_type,entity_id,metadata)
 VALUES(v_actor,'finance.expense.proposed','finance_expense',v_id,jsonb_build_object('amount_idr',p_amount_idr,'category',trim(p_category)));
 INSERT INTO public.finance_notification_outbox(event_key,recipient_user_id,payload)
 SELECT 'expense_proposed:'||v_id::text,u.id,jsonb_build_object('event','expense_proposed','expense_id',v_id)
 FROM public.app_users u WHERE u.role='owner' ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
 RETURN QUERY SELECT v_id,'pending'::text,false;
END; $function$;

CREATE OR REPLACE FUNCTION public.finance_dispatch_notification_outbox(p_limit integer DEFAULT 100)
RETURNS TABLE(processed integer,delivered integer,skipped integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_actor uuid:=public.app_current_user_id(); v_row record; v_title text; v_message text;
 v_processed integer:=0; v_delivered integer:=0; v_skipped integer:=0;
BEGIN
 IF public.app_current_user_role() IS DISTINCT FROM 'owner' OR v_actor IS NULL THEN RAISE EXCEPTION 'not authorized'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch size'; END IF;
 FOR v_row IN SELECT o.id,o.event_key,o.recipient_user_id,o.payload FROM public.finance_notification_outbox o
 WHERE o.status='queued' AND o.available_at<=pg_catalog.now() ORDER BY o.id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
  v_processed:=v_processed+1;
  IF EXISTS(SELECT 1 FROM public.finance_notification_preferences p WHERE p.user_id=v_row.recipient_user_id AND p.in_app_enabled=false) THEN
   UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
   v_skipped:=v_skipped+1;
   CONTINUE;
  END IF;
  v_title:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan baru' WHEN 'payment_pending_verification' THEN 'Pembayaran menunggu verifikasi'
   WHEN 'payment_verified' THEN 'Pembayaran terverifikasi' WHEN 'payment_rejected' THEN 'Pembayaran ditolak' WHEN 'expense_proposed' THEN 'Pengajuan pengeluaran'
   WHEN 'expense_decided' THEN 'Keputusan pengeluaran' WHEN 'package_proposed' THEN 'Pengajuan perubahan paket'
   WHEN 'settings_decided' THEN 'Keputusan perubahan paket' ELSE 'Pembaruan keuangan' END;
  v_message:=CASE v_row.payload->>'event'
   WHEN 'invoice_issued' THEN 'Tagihan '||coalesce(v_row.payload->>'invoice_number','baru')||' telah diterbitkan.'
   WHEN 'payment_pending_verification' THEN 'Ada pembayaran yang menunggu pemeriksaan Owner.'
   WHEN 'payment_verified' THEN 'Pembayaran untuk tagihan Anda telah diverifikasi.'
   WHEN 'payment_rejected' THEN 'Pembayaran Anda ditolak. Silakan periksa alasan penolakan pada Admin.'
   WHEN 'expense_proposed' THEN 'Admin mengajukan pengeluaran untuk ditinjau.'
   WHEN 'expense_decided' THEN 'Pengajuan pengeluaran telah diputuskan: '||coalesce(v_row.payload->>'status','updated')||'.'
   WHEN 'package_proposed' THEN 'Admin mengajukan perubahan paket untuk ditinjau.'
   WHEN 'settings_decided' THEN 'Pengajuan perubahan paket telah diputuskan.'
   ELSE 'Ada pembaruan pada modul keuangan.' END;
  INSERT INTO public.finance_notifications(recipient_user_id,event_key,title,message)
  VALUES(v_row.recipient_user_id,v_row.event_key,v_title,v_message) ON CONFLICT(event_key,recipient_user_id) DO NOTHING;
  UPDATE public.finance_notification_outbox SET status='sent',sent_at=pg_catalog.now(),attempts=attempts+1 WHERE id=v_row.id;
  v_delivered:=v_delivered+1;
 END LOOP;
 RETURN QUERY SELECT v_processed,v_delivered,v_skipped;
END; $function$;

REVOKE ALL ON FUNCTION public.finance_verify_payment(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_expense(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_dispatch_notification_outbox(integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.finance_verify_payment(uuid, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_expense(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_issue_invoice(uuid, uuid, date, date, date, bigint, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_package_proposal(text, jsonb, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_submit_expense(text, text, bigint, date, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_dispatch_notification_outbox(integer) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('013_finance_transaction_functions', 'Atomic Finance issuance, proposals, approvals, cashbook and in-app outbox transitions')
ON CONFLICT (version) DO NOTHING;

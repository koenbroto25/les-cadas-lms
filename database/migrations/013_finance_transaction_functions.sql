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

  IF p_decision = 'approved' AND v_proposal.proposal_kind IN ('package_create', 'package_update') THEN
    v_code := v_proposal.payload ->> 'code';
    v_name := v_proposal.payload ->> 'name';
    v_program := v_proposal.payload ->> 'program';
    v_cycle := v_proposal.payload ->> 'billing_cycle';
    IF coalesce(v_proposal.payload ->> 'amount_idr', '') !~ '^[1-9][0-9]{0,11}$'
       OR coalesce(v_proposal.payload ->> 'version', '') !~ '^[1-9][0-9]{0,5}$'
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

REVOKE ALL ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_verify_payment(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_expense(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finance_record_payment(uuid, bigint, text, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_verify_payment(uuid, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_expense(uuid, text, text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.finance_decide_settings_proposal(uuid, text, text) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('013_finance_transaction_functions', 'Atomic Owner-only payment verification, expense and package approval transitions')
ON CONFLICT (version) DO NOTHING;

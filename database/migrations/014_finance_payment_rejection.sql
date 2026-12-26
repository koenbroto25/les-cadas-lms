-- LES CADAS LMS migration 014: Owner payment rejection transition.
-- Source-only draft. Depends on 012_finance_core and 013_finance_transaction_functions.
-- Do NOT apply to Neon Production without separate explicit approval and reviewed rollout.
-- Adds explicit rejection evidence; rejection is not a refund or a cashbook reversal.

ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS rejected_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS rejected_at timestamptz;

ALTER TABLE public.payment_transactions
  DROP CONSTRAINT IF EXISTS payment_transactions_rejection_actor_check;
ALTER TABLE public.payment_transactions
  ADD CONSTRAINT payment_transactions_rejection_actor_check
  CHECK (rejected_by IS NULL OR rejected_by <> recorded_by) NOT VALID;

-- Keep the optional rejection evidence internally consistent. Legacy rejected rows with
-- all three fields NULL remain valid; every newly populated rejection record must be complete.
ALTER TABLE public.payment_transactions
  DROP CONSTRAINT IF EXISTS payment_transactions_rejection_metadata_consistency_check;
ALTER TABLE public.payment_transactions
  ADD CONSTRAINT payment_transactions_rejection_metadata_consistency_check
  CHECK (
    (rejected_by IS NULL AND rejection_reason IS NULL AND rejected_at IS NULL)
    OR (
      status = 'rejected'
      AND rejected_by IS NOT NULL
      AND rejection_reason IS NOT NULL
      AND length(trim(rejection_reason)) BETWEEN 3 AND 500
      AND rejected_at IS NOT NULL
      AND rejected_by <> recorded_by
    )
  ) NOT VALID;

CREATE OR REPLACE FUNCTION public.finance_reject_payment(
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
    RAISE EXCEPTION 'invalid payment rejection payload';
  END IF;

  SELECT * INTO v_payment
  FROM public.payment_transactions
  WHERE id = p_transaction_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found'::text;
    RETURN;
  END IF;
  IF v_payment.status <> 'pending_verification' THEN
    RETURN QUERY SELECT false, v_payment.status;
    RETURN;
  END IF;
  IF v_payment.recorded_by = v_actor THEN
    RAISE EXCEPTION 'self rejection is not permitted';
  END IF;
  IF v_payment.transaction_kind <> 'receipt' THEN
    RAISE EXCEPTION 'only receipt payments can be rejected';
  END IF;

  UPDATE public.payment_transactions
  SET status = 'rejected',
      rejected_by = v_actor,
      rejection_reason = trim(p_reason),
      rejected_at = pg_catalog.now()
  WHERE id = p_transaction_id;

  SELECT student_id INTO v_student_id
  FROM public.payment_invoices
  WHERE id = v_payment.invoice_id;

  INSERT INTO public.finance_audit_events (
    actor_user_id, action, entity_type, entity_id, metadata
  ) VALUES (
    v_actor, 'finance.payment.rejected', 'payment_transaction', v_payment.id,
    jsonb_build_object('reason', trim(p_reason), 'invoice_id', v_payment.invoice_id)
  );

  v_event_key := 'payment_rejected:' || v_payment.id::text;
  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  VALUES (
    v_event_key, v_student_id,
    jsonb_build_object('event', 'payment_rejected', 'transaction_id', v_payment.id, 'invoice_id', v_payment.invoice_id)
  )
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  INSERT INTO public.finance_notification_outbox(event_key, recipient_user_id, payload)
  SELECT v_event_key, psl.guardian_id,
    jsonb_build_object('event', 'payment_rejected', 'transaction_id', v_payment.id, 'invoice_id', v_payment.invoice_id)
  FROM public.parent_student_links psl
  WHERE psl.student_id = v_student_id AND psl.status = 'active'
  ON CONFLICT (event_key, recipient_user_id) DO NOTHING;

  RETURN QUERY SELECT true, 'rejected'::text;
END;
$function$;

REVOKE ALL ON FUNCTION public.finance_reject_payment(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finance_reject_payment(uuid, text) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('014_finance_payment_rejection', 'Owner-only payment rejection with reason, audit and recipient-scoped outbox')
ON CONFLICT (version) DO NOTHING;

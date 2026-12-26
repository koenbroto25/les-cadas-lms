-- LES CADAS LMS migration 012: finance core schema proposal.
-- Source-only draft. Depends on prepared migrations 010 (Guardian links) and 011 (Owner role/RLS).
-- Both dependencies remain unapplied to Production; therefore this draft is not executable today.
-- Do NOT apply to Neon Production without separate explicit approval.
-- Neon Production main remains read-only. No temporary database/branch is permitted.
-- Monetary values are integer IDR. Ledger rows are append-only; corrections use compensating entries.

CREATE TABLE IF NOT EXISTS public.finance_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 160),
  program text NOT NULL CHECK (program IN ('SD', 'SMP', 'TKA', 'special')),
  billing_cycle text NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'custom')),
  amount_idr bigint NOT NULL CHECK (amount_idr > 0),
  version integer NOT NULL CHECK (version > 0),
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  UNIQUE (code, version)
);

CREATE TABLE IF NOT EXISTS public.finance_settings_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_kind text NOT NULL CHECK (proposal_kind IN ('package_create', 'package_update', 'billing_policy')),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  reason text NOT NULL CHECK (length(trim(reason)) BETWEEN 3 AND 1000),
  requested_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'changes_requested')),
  decided_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  decision_reason text,
  decided_at timestamptz,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 128),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (requested_by, idempotency_key),
  CHECK ((status = 'pending' AND decided_by IS NULL AND decided_at IS NULL)
      OR (status <> 'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL)),
  CHECK (decided_by IS NULL OR decided_by <> requested_by)
);

CREATE TABLE IF NOT EXISTS public.student_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  finance_package_id uuid NOT NULL REFERENCES public.finance_packages(id) ON DELETE RESTRICT,
  package_snapshot jsonb NOT NULL CHECK (jsonb_typeof(package_snapshot) = 'object'),
  period_start date NOT NULL,
  period_end date NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  created_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start)
);
CREATE INDEX IF NOT EXISTS student_subscriptions_student_period_idx
  ON public.student_subscriptions (student_id, period_start DESC, period_end DESC);

CREATE TABLE IF NOT EXISTS public.payment_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE,
  student_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  subscription_id uuid REFERENCES public.student_subscriptions(id) ON DELETE RESTRICT,
  package_snapshot jsonb NOT NULL CHECK (jsonb_typeof(package_snapshot) = 'object'),
  period_start date NOT NULL,
  period_end date NOT NULL,
  total_amount_idr bigint NOT NULL CHECK (total_amount_idr > 0),
  discount_amount_idr bigint NOT NULL DEFAULT 0 CHECK (discount_amount_idr >= 0),
  due_at date NOT NULL,
  issued_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 128),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (issued_by, idempotency_key),
  CHECK (period_end >= period_start),
  CHECK (discount_amount_idr <= total_amount_idr)
);
CREATE INDEX IF NOT EXISTS payment_invoices_student_due_idx
  ON public.payment_invoices (student_id, due_at DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.payment_invoices(id) ON DELETE RESTRICT,
  amount_idr bigint NOT NULL CHECK (amount_idr > 0),
  transaction_kind text NOT NULL DEFAULT 'receipt' CHECK (transaction_kind IN ('receipt', 'refund', 'reversal')),
  method text NOT NULL CHECK (method IN ('cash', 'bank_transfer', 'e_wallet', 'other')),
  external_reference text CHECK (external_reference IS NULL OR length(external_reference) <= 160),
  status text NOT NULL DEFAULT 'pending_verification'
    CHECK (status IN ('pending_verification', 'verified', 'rejected', 'voided')),
  recorded_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  verified_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  verification_reason text,
  verified_at timestamptz,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 128),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (recorded_by, idempotency_key),
  CHECK ((status = 'verified' AND verified_by IS NOT NULL AND verified_at IS NOT NULL)
      OR (status <> 'verified' AND verified_by IS NULL AND verified_at IS NULL)),
  CHECK (verified_by IS NULL OR verified_by <> recorded_by)
);
CREATE INDEX IF NOT EXISTS payment_transactions_invoice_status_idx
  ON public.payment_transactions (invoice_id, status, created_at);

CREATE TABLE IF NOT EXISTS public.finance_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (length(trim(category)) BETWEEN 2 AND 80),
  description text NOT NULL CHECK (length(trim(description)) BETWEEN 3 AND 500),
  amount_idr bigint NOT NULL CHECK (amount_idr > 0),
  expense_date date NOT NULL,
  payee text CHECK (payee IS NULL OR length(payee) <= 160),
  requested_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  decided_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  decision_reason text,
  decided_at timestamptz,
  idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 16 AND 128),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (requested_by, idempotency_key),
  CHECK ((status = 'pending' AND decided_by IS NULL AND decided_at IS NULL)
      OR (status <> 'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL)),
  CHECK (decided_by IS NULL OR decided_by <> requested_by)
);
CREATE INDEX IF NOT EXISTS finance_expenses_status_date_idx
  ON public.finance_expenses (status, expense_date DESC);


CREATE TABLE IF NOT EXISTS public.payment_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES public.payment_transactions(id) ON DELETE RESTRICT,
  private_storage_key text NOT NULL UNIQUE CHECK (length(private_storage_key) BETWEEN 1 AND 512),
  content_type text NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'application/pdf')),
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes BETWEEN 1 AND 10485760),
  sha256 text NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  approval_kind text NOT NULL CHECK (approval_kind IN ('settings', 'payment', 'expense', 'refund', 'correction')),
  entity_id uuid NOT NULL,
  requested_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'changes_requested')),
  decided_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  decision_reason text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'pending' AND decided_by IS NULL AND decided_at IS NULL)
      OR (status <> 'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL)),
  CHECK (decided_by IS NULL OR decided_by <> requested_by)
);
CREATE INDEX IF NOT EXISTS finance_approvals_status_created_idx
  ON public.finance_approvals (status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.finance_cashbook_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_kind text NOT NULL CHECK (entry_kind IN ('income', 'expense', 'reversal')),
  source_kind text NOT NULL CHECK (source_kind IN ('payment', 'expense', 'refund', 'correction')),
  source_id uuid NOT NULL,
  amount_idr bigint NOT NULL CHECK (amount_idr > 0),
  effective_at timestamptz NOT NULL,
  posted_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_kind, source_id, entry_kind)
);
CREATE INDEX IF NOT EXISTS finance_cashbook_effective_idx
  ON public.finance_cashbook_entries (effective_at DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS public.finance_audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  correlation_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS finance_audit_events_created_idx
  ON public.finance_audit_events (created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.finance_notification_outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_key text NOT NULL,
  recipient_user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_key, recipient_user_id)
);
CREATE INDEX IF NOT EXISTS finance_notification_outbox_queue_idx
  ON public.finance_notification_outbox (status, available_at, id);

CREATE TABLE IF NOT EXISTS public.finance_notifications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipient_user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  event_key text NOT NULL,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  message text NOT NULL CHECK (length(message) BETWEEN 1 AND 500),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_key, recipient_user_id)
);
CREATE INDEX IF NOT EXISTS finance_notifications_recipient_idx
  ON public.finance_notifications (recipient_user_id, created_at DESC);

-- Every finance table is RLS protected. No direct UPDATE/DELETE on ledger or workflow tables
-- is granted to the runtime role. Narrow SECURITY DEFINER transition functions are a follow-up
-- implementation requirement and must be reviewed before any Production migration approval.
DO $block$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'finance_packages', 'finance_settings_proposals', 'student_subscriptions',
    'payment_invoices', 'payment_transactions', 'payment_evidence', 'finance_notification_preferences', 'finance_expenses',
    'finance_approvals', 'finance_cashbook_entries', 'finance_audit_events',
    'finance_notification_outbox', 'finance_notifications'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM les_cadas_runtime', table_name);
  END LOOP;
END;
$block$;

CREATE POLICY finance_packages_read ON public.finance_packages FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));

CREATE POLICY finance_settings_proposals_read ON public.finance_settings_proposals FOR SELECT
USING (public.app_current_user_role() = 'owner' OR requested_by = public.app_current_user_id());
CREATE POLICY finance_settings_proposals_insert ON public.finance_settings_proposals FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id());

CREATE POLICY student_subscriptions_read ON public.student_subscriptions FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR (public.app_current_user_role() = 'student' AND student_id = public.app_current_user_id())
  OR (public.app_current_user_role() = 'guardian' AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = public.app_current_user_id()
      AND psl.student_id = student_subscriptions.student_id AND psl.status = 'active'
  ))
);

CREATE POLICY payment_invoices_read ON public.payment_invoices FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR (public.app_current_user_role() = 'student' AND student_id = public.app_current_user_id())
  OR (public.app_current_user_role() = 'guardian' AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = public.app_current_user_id()
      AND psl.student_id = payment_invoices.student_id AND psl.status = 'active'
  ))
);
CREATE POLICY payment_invoices_insert ON public.payment_invoices FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND issued_by = public.app_current_user_id());

CREATE POLICY payment_transactions_read ON public.payment_transactions FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR EXISTS (
    SELECT 1 FROM public.payment_invoices invoice
    WHERE invoice.id = payment_transactions.invoice_id
      AND (
        (public.app_current_user_role() = 'student' AND invoice.student_id = public.app_current_user_id())
        OR (public.app_current_user_role() = 'guardian' AND EXISTS (
          SELECT 1 FROM public.parent_student_links psl
          WHERE psl.guardian_id = public.app_current_user_id()
            AND psl.student_id = invoice.student_id AND psl.status = 'active'
        ))
      )
  )
);
CREATE POLICY payment_transactions_insert ON public.payment_transactions FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND recorded_by = public.app_current_user_id()
  AND transaction_kind = 'receipt' AND status = 'pending_verification');

CREATE POLICY payment_evidence_read ON public.payment_evidence FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR EXISTS (
    SELECT 1 FROM public.payment_transactions transaction_row
    JOIN public.payment_invoices invoice ON invoice.id = transaction_row.invoice_id
    WHERE transaction_row.id = payment_evidence.transaction_id
      AND (
        (public.app_current_user_role() = 'student' AND invoice.student_id = public.app_current_user_id())
        OR (public.app_current_user_role() = 'guardian' AND EXISTS (
          SELECT 1 FROM public.parent_student_links psl
          WHERE psl.guardian_id = public.app_current_user_id()
            AND psl.student_id = invoice.student_id AND psl.status = 'active'
        ))
      )
  )
);
CREATE POLICY payment_evidence_insert ON public.payment_evidence FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND uploaded_by = public.app_current_user_id());

CREATE POLICY finance_notification_preferences_read ON public.finance_notification_preferences FOR SELECT
USING (user_id = public.app_current_user_id());
CREATE POLICY finance_notification_preferences_insert ON public.finance_notification_preferences FOR INSERT
WITH CHECK (user_id = public.app_current_user_id());
CREATE POLICY finance_notification_preferences_update ON public.finance_notification_preferences FOR UPDATE
USING (user_id = public.app_current_user_id())
WITH CHECK (user_id = public.app_current_user_id());

CREATE POLICY payment_evidence_read ON public.payment_evidence FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR EXISTS (
    SELECT 1 FROM public.payment_transactions transaction_row
    JOIN public.payment_invoices invoice ON invoice.id = transaction_row.invoice_id
    WHERE transaction_row.id = payment_evidence.transaction_id
      AND (
        (public.app_current_user_role() = 'student' AND invoice.student_id = public.app_current_user_id())
        OR (public.app_current_user_role() = 'guardian' AND EXISTS (
          SELECT 1 FROM public.parent_student_links psl
          WHERE psl.guardian_id = public.app_current_user_id()
            AND psl.student_id = invoice.student_id AND psl.status = 'active'
        ))
      )
  )
);
CREATE POLICY payment_evidence_insert ON public.payment_evidence FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND uploaded_by = public.app_current_user_id());

CREATE POLICY finance_notification_preferences_read ON public.finance_notification_preferences FOR SELECT
USING (user_id = public.app_current_user_id());
CREATE POLICY finance_notification_preferences_insert ON public.finance_notification_preferences FOR INSERT
WITH CHECK (user_id = public.app_current_user_id());
CREATE POLICY finance_notification_preferences_update ON public.finance_notification_preferences FOR UPDATE
USING (user_id = public.app_current_user_id())
WITH CHECK (user_id = public.app_current_user_id());

CREATE POLICY finance_expenses_read ON public.finance_expenses FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));
CREATE POLICY finance_expenses_insert ON public.finance_expenses FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id()
  AND status = 'pending' AND decided_by IS NULL AND decided_at IS NULL);

CREATE POLICY finance_approvals_read ON public.finance_approvals FOR SELECT
USING (public.app_current_user_role() = 'owner' OR requested_by = public.app_current_user_id());
CREATE POLICY finance_approvals_insert ON public.finance_approvals FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id()
  AND status = 'pending' AND decided_by IS NULL AND decided_at IS NULL);

CREATE POLICY finance_cashbook_read ON public.finance_cashbook_entries FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));
CREATE POLICY finance_audit_read ON public.finance_audit_events FOR SELECT
USING (public.app_current_user_role() = 'owner');

CREATE POLICY finance_notifications_recipient_read ON public.finance_notifications FOR SELECT
USING (recipient_user_id = public.app_current_user_id());
CREATE POLICY finance_notifications_recipient_update ON public.finance_notifications FOR UPDATE
USING (recipient_user_id = public.app_current_user_id())
WITH CHECK (recipient_user_id = public.app_current_user_id());

GRANT SELECT ON public.finance_packages, public.finance_settings_proposals,
  public.student_subscriptions, public.payment_invoices, public.payment_transactions,
  public.finance_expenses, public.finance_approvals, public.finance_cashbook_entries,
  public.payment_evidence, public.finance_notification_preferences,
  public.finance_notifications TO les_cadas_runtime;
GRANT INSERT ON public.finance_settings_proposals, public.payment_invoices,
  public.payment_transactions, public.payment_evidence, public.finance_notification_preferences,
  public.finance_expenses, public.finance_approvals
  TO les_cadas_runtime;
GRANT UPDATE (read_at) ON public.finance_notifications TO les_cadas_runtime;
GRANT UPDATE (in_app_enabled, email_enabled, updated_at)
  ON public.finance_notification_preferences TO les_cadas_runtime;
GRANT UPDATE (in_app_enabled, email_enabled, updated_at)
  ON public.finance_notification_preferences TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('012_finance_core', 'Finance packages, invoices, manual payment records, approvals, cashbook, audit and notification foundations')
ON CONFLICT (version) DO NOTHING;
),
  uploaded_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payment_evidence_transaction_idx
  ON public.payment_evidence (transaction_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.finance_notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.app_users(id) ON DELETE CASCADE,
  in_app_enabled boolean NOT NULL DEFAULT true,
  email_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.finance_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  approval_kind text NOT NULL CHECK (approval_kind IN ('settings', 'payment', 'expense', 'refund', 'correction')),
  entity_id uuid NOT NULL,
  requested_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'changes_requested')),
  decided_by uuid REFERENCES public.app_users(id) ON DELETE RESTRICT,
  decision_reason text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'pending' AND decided_by IS NULL AND decided_at IS NULL)
      OR (status <> 'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL)),
  CHECK (decided_by IS NULL OR decided_by <> requested_by)
);
CREATE INDEX IF NOT EXISTS finance_approvals_status_created_idx
  ON public.finance_approvals (status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.finance_cashbook_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_kind text NOT NULL CHECK (entry_kind IN ('income', 'expense', 'reversal')),
  source_kind text NOT NULL CHECK (source_kind IN ('payment', 'expense', 'refund', 'correction')),
  source_id uuid NOT NULL,
  amount_idr bigint NOT NULL CHECK (amount_idr > 0),
  effective_at timestamptz NOT NULL,
  posted_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_kind, source_id, entry_kind)
);
CREATE INDEX IF NOT EXISTS finance_cashbook_effective_idx
  ON public.finance_cashbook_entries (effective_at DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS public.finance_audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  correlation_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS finance_audit_events_created_idx
  ON public.finance_audit_events (created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.finance_notification_outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_key text NOT NULL,
  recipient_user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_key, recipient_user_id)
);
CREATE INDEX IF NOT EXISTS finance_notification_outbox_queue_idx
  ON public.finance_notification_outbox (status, available_at, id);

CREATE TABLE IF NOT EXISTS public.finance_notifications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipient_user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  event_key text NOT NULL,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  message text NOT NULL CHECK (length(message) BETWEEN 1 AND 500),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_key, recipient_user_id)
);
CREATE INDEX IF NOT EXISTS finance_notifications_recipient_idx
  ON public.finance_notifications (recipient_user_id, created_at DESC);

-- Every finance table is RLS protected. No direct UPDATE/DELETE on ledger or workflow tables
-- is granted to the runtime role. Narrow SECURITY DEFINER transition functions are a follow-up
-- implementation requirement and must be reviewed before any Production migration approval.
DO $block$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'finance_packages', 'finance_settings_proposals', 'student_subscriptions',
    'payment_invoices', 'payment_transactions', 'payment_evidence',
    'finance_notification_preferences', 'finance_expenses',
    'finance_approvals', 'finance_cashbook_entries', 'finance_audit_events',
    'finance_notification_outbox', 'finance_notifications'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM les_cadas_runtime', table_name);
  END LOOP;
END;
$block$;

CREATE POLICY finance_packages_read ON public.finance_packages FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));

CREATE POLICY finance_settings_proposals_read ON public.finance_settings_proposals FOR SELECT
USING (public.app_current_user_role() = 'owner' OR requested_by = public.app_current_user_id());
CREATE POLICY finance_settings_proposals_insert ON public.finance_settings_proposals FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id());

CREATE POLICY student_subscriptions_read ON public.student_subscriptions FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR (public.app_current_user_role() = 'student' AND student_id = public.app_current_user_id())
  OR (public.app_current_user_role() = 'guardian' AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = public.app_current_user_id()
      AND psl.student_id = student_subscriptions.student_id AND psl.status = 'active'
  ))
);

CREATE POLICY payment_invoices_read ON public.payment_invoices FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR (public.app_current_user_role() = 'student' AND student_id = public.app_current_user_id())
  OR (public.app_current_user_role() = 'guardian' AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = public.app_current_user_id()
      AND psl.student_id = payment_invoices.student_id AND psl.status = 'active'
  ))
);
CREATE POLICY payment_invoices_insert ON public.payment_invoices FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND issued_by = public.app_current_user_id());

CREATE POLICY payment_transactions_read ON public.payment_transactions FOR SELECT
USING (
  public.app_current_user_role() IN ('owner', 'admin')
  OR EXISTS (
    SELECT 1 FROM public.payment_invoices invoice
    WHERE invoice.id = payment_transactions.invoice_id
      AND (
        (public.app_current_user_role() = 'student' AND invoice.student_id = public.app_current_user_id())
        OR (public.app_current_user_role() = 'guardian' AND EXISTS (
          SELECT 1 FROM public.parent_student_links psl
          WHERE psl.guardian_id = public.app_current_user_id()
            AND psl.student_id = invoice.student_id AND psl.status = 'active'
        ))
      )
  )
);
CREATE POLICY payment_transactions_insert ON public.payment_transactions FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND recorded_by = public.app_current_user_id()
  AND transaction_kind = 'receipt' AND status = 'pending_verification');

CREATE POLICY finance_expenses_read ON public.finance_expenses FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));
CREATE POLICY finance_expenses_insert ON public.finance_expenses FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id()
  AND status = 'pending' AND decided_by IS NULL AND decided_at IS NULL);

CREATE POLICY finance_approvals_read ON public.finance_approvals FOR SELECT
USING (public.app_current_user_role() = 'owner' OR requested_by = public.app_current_user_id());
CREATE POLICY finance_approvals_insert ON public.finance_approvals FOR INSERT
WITH CHECK (public.app_current_user_role() = 'admin' AND requested_by = public.app_current_user_id()
  AND status = 'pending' AND decided_by IS NULL AND decided_at IS NULL);

CREATE POLICY finance_cashbook_read ON public.finance_cashbook_entries FOR SELECT
USING (public.app_current_user_role() IN ('owner', 'admin'));
CREATE POLICY finance_audit_read ON public.finance_audit_events FOR SELECT
USING (public.app_current_user_role() = 'owner');

CREATE POLICY finance_notifications_recipient_read ON public.finance_notifications FOR SELECT
USING (recipient_user_id = public.app_current_user_id());
CREATE POLICY finance_notifications_recipient_update ON public.finance_notifications FOR UPDATE
USING (recipient_user_id = public.app_current_user_id())
WITH CHECK (recipient_user_id = public.app_current_user_id());

GRANT SELECT ON public.finance_packages, public.finance_settings_proposals,
  public.student_subscriptions, public.payment_invoices, public.payment_transactions,
  public.finance_expenses, public.finance_approvals, public.finance_cashbook_entries,
  public.finance_notifications TO les_cadas_runtime;
GRANT INSERT ON public.finance_settings_proposals, public.payment_invoices,
  public.payment_transactions, public.payment_evidence, public.finance_expenses, public.finance_approvals
  TO les_cadas_runtime;
GRANT UPDATE (read_at) ON public.finance_notifications TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('012_finance_core', 'Finance packages, invoices, manual payment records, approvals, cashbook, audit and notification foundations')
ON CONFLICT (version) DO NOTHING;

import { Router, type RequestHandler } from 'express';
import { requireAuth } from './auth';
import { withUserContext } from './db';
import { validateFinancePaymentDraft } from './finance-contract';

export const financeRouter = Router();

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const requireRoles = (roles: readonly string[], errorCode: string): RequestHandler =>
  (request, response, next) => {
    if (!request.authUser) {
      response.status(401).json({ error: 'authentication_required' });
      return;
    }
    if (!roles.includes(request.authUser.role)) {
      response.status(403).json({ error: errorCode });
      return;
    }
    next();
  };

const financeSchemaUnavailable = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  return code === '42P01' || code === '42883' || code === '42704';
};

function handleFinanceError(error: unknown, response: import('express').Response, next: import('express').NextFunction): void {
  if (financeSchemaUnavailable(error)) {
    response.status(503).json({ error: 'finance_schema_not_ready' });
    return;
  }
  next(error);
}

financeRouter.use(requireAuth);

financeRouter.get('/billing/invoices', requireRoles(['student', 'guardian'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const rows = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT invoice.id, invoice.invoice_number, invoice.student_id,
                student.full_name AS student_name, invoice.package_snapshot,
                invoice.period_start, invoice.period_end, invoice.total_amount_idr,
                invoice.discount_amount_idr, invoice.due_at, invoice.created_at,
                COALESCE((
                  SELECT SUM(CASE WHEN transaction_row.transaction_kind = 'receipt'
                                  THEN transaction_row.amount_idr ELSE -transaction_row.amount_idr END)
                  FROM public.payment_transactions transaction_row
                  WHERE transaction_row.invoice_id = invoice.id
                    AND transaction_row.status = 'verified'
                ), 0)::bigint AS verified_paid_amount_idr
           FROM public.payment_invoices invoice
           JOIN public.app_users student ON student.id = invoice.student_id
          ORDER BY invoice.due_at DESC, invoice.created_at DESC`,
      );
      return result.rows;
    });
    response.json({ invoices: rows });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.get('/admin/invoices', requireRoles(['admin'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const rows = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT invoice.id, invoice.invoice_number, invoice.student_id,
                student.full_name AS student_name, invoice.package_snapshot,
                invoice.period_start, invoice.period_end, invoice.total_amount_idr,
                invoice.discount_amount_idr, invoice.due_at, invoice.created_at,
                COALESCE((
                  SELECT SUM(CASE WHEN transaction_row.transaction_kind = 'receipt'
                                  THEN transaction_row.amount_idr ELSE -transaction_row.amount_idr END)
                  FROM public.payment_transactions transaction_row
                  WHERE transaction_row.invoice_id = invoice.id
                    AND transaction_row.status = 'verified'
                ), 0)::bigint AS verified_paid_amount_idr
           FROM public.payment_invoices invoice
           JOIN public.app_users student ON student.id = invoice.student_id
          ORDER BY invoice.due_at DESC, invoice.created_at DESC
          LIMIT 500`,
      );
      return result.rows;
    });
    response.json({ invoices: rows });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/admin/payments', requireRoles(['admin'], 'finance_payment_record_forbidden'), async (request, response, next) => {
  try {
    const draft = validateFinancePaymentDraft(request.body);
    if (!draft) {
      response.status(400).json({ error: 'invalid_payment_payload' });
      return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const existing = await client.query(
        `SELECT id, invoice_id, amount_idr, method, external_reference, status
           FROM public.payment_transactions
          WHERE recorded_by = $1 AND idempotency_key = $2`,
        [request.authUser!.id, draft.idempotencyKey],
      );
      if (existing.rows[0]) {
        const row = existing.rows[0];
        const same = row.invoice_id === draft.invoiceId
          && Number(row.amount_idr) === draft.amount
          && row.method === draft.method
          && (row.external_reference ?? null) === draft.reference;
        return same ? { conflict: false, row, replay: true } : { conflict: true, row: null, replay: false };
      }
      const inserted = await client.query(
        `INSERT INTO public.payment_transactions
           (invoice_id, amount_idr, transaction_kind, method, external_reference,
            status, recorded_by, idempotency_key)
         VALUES ($1, $2, 'receipt', $3, $4, 'pending_verification', $5, $6)
         RETURNING id, invoice_id, amount_idr, method, external_reference, status, created_at`,
        [draft.invoiceId, draft.amount, draft.method, draft.reference, request.authUser!.id, draft.idempotencyKey],
      );
      return { conflict: false, row: inserted.rows[0], replay: false };
    });
    if (result.conflict) {
      response.status(409).json({ error: 'idempotency_key_reused_with_different_payload' });
      return;
    }
    response.status(result.replay ? 200 : 201).json({ payment: result.row, replay: result.replay });
  } catch (error) {
    if (error && typeof error === 'object' && (error as { code?: string }).code === '23505') {
      response.status(409).json({ error: 'payment_already_recorded' });
      return;
    }
    handleFinanceError(error, response, next);
  }
});

financeRouter.get('/owner/overview', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const overview = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT
           (SELECT count(*)::int FROM public.payment_invoices) AS invoice_count,
           (SELECT count(*)::int FROM public.payment_transactions WHERE status = 'pending_verification') AS pending_payments,
           (SELECT count(*)::int FROM public.finance_expenses WHERE status = 'pending') AS pending_expenses,
           (SELECT count(*)::int FROM public.finance_settings_proposals WHERE status = 'pending') AS pending_settings,
           (SELECT COALESCE(sum(amount_idr), 0)::bigint FROM public.finance_cashbook_entries WHERE entry_kind = 'income') AS total_income_idr,
           (SELECT COALESCE(sum(amount_idr), 0)::bigint FROM public.finance_cashbook_entries WHERE entry_kind = 'expense') AS total_expense_idr`,
      );
      return result.rows[0];
    });
    response.json({ overview });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.get('/owner/approvals', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const approvals = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT * FROM (
           SELECT 'payment'::text AS kind, id, recorded_by AS requested_by, created_at,
                  amount_idr::text AS amount_idr, status, invoice_id::text AS reference_id
             FROM public.payment_transactions WHERE status = 'pending_verification'
           UNION ALL
           SELECT 'expense', id, requested_by, created_at,
                  amount_idr::text, status, NULL::text
             FROM public.finance_expenses WHERE status = 'pending'
           UNION ALL
           SELECT 'settings', id, requested_by, created_at,
                  NULL::text, status, proposal_kind
             FROM public.finance_settings_proposals WHERE status = 'pending'
         ) pending
         ORDER BY created_at ASC
         LIMIT 200`,
      );
      return result.rows;
    });
    response.json({ approvals });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/owner/payments/:id/verify', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const rawId = request.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const reason = typeof request.body?.reason === 'string' ? request.body.reason.trim() : '';
    if (!uuidPattern.test(id) || reason.length < 3 || reason.length > 500) {
      response.status(400).json({ error: 'invalid_payment_verification_payload' });
      return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const decision = await client.query(
        'SELECT * FROM public.finance_verify_payment($1, $2)',
        [id, reason],
      );
      return decision.rows[0];
    });
    response.json({ result });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/owner/expenses/:id/decision', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const rawId = request.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const decision = request.body?.decision;
    const reason = typeof request.body?.reason === 'string' ? request.body.reason.trim() : '';
    if (!uuidPattern.test(id) || !['approved', 'rejected'].includes(decision) || reason.length < 3 || reason.length > 500) {
      response.status(400).json({ error: 'invalid_expense_decision_payload' });
      return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const query = await client.query('SELECT * FROM public.finance_decide_expense($1, $2, $3)', [id, decision, reason]);
      return query.rows[0];
    });
    response.json({ result });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/owner/settings/:id/decision', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const rawId = request.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const decision = request.body?.decision;
    const reason = typeof request.body?.reason === 'string' ? request.body.reason.trim() : '';
    if (!uuidPattern.test(id) || !['approved', 'rejected', 'changes_requested'].includes(decision) || reason.length < 3 || reason.length > 500) {
      response.status(400).json({ error: 'invalid_settings_decision_payload' });
      return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const query = await client.query('SELECT * FROM public.finance_decide_settings_proposal($1, $2, $3)', [id, decision, reason]);
      return query.rows[0];
    });
    response.json({ result });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.get('/notifications', requireRoles(['owner', 'admin', 'teacher', 'student', 'guardian'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const notifications = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT id, event_key, title, message, read_at, created_at
           FROM public.finance_notifications
          WHERE recipient_user_id = $1
          ORDER BY created_at DESC
          LIMIT 100`,
        [request.authUser!.id],
      );
      return result.rows;
    });
    response.json({ notifications });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/notifications/:id/read', requireRoles(['owner', 'admin', 'teacher', 'student', 'guardian'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const rawId = request.params.id;
    const notificationId = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!/^\\d{1,18}$/.test(notificationId)) {
      response.status(400).json({ error: 'invalid_notification_id' });
      return;
    }
    const updated = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `UPDATE public.finance_notifications
            SET read_at = COALESCE(read_at, pg_catalog.now())
          WHERE id = $1 AND recipient_user_id = $2
          RETURNING id, read_at`,
        [notificationId, request.authUser!.id],
      );
      return result.rows[0] ?? null;
    });
    if (!updated) {
      response.status(404).json({ error: 'notification_not_found' });
      return;
    }
    response.json({ notification: updated });
  } catch (error) { handleFinanceError(error, response, next); }
});

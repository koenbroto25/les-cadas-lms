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
      const recorded = await client.query(
        'SELECT * FROM public.finance_record_payment($1, $2, $3, $4, $5)',
        [draft.invoiceId, draft.amount, draft.method, draft.reference, draft.idempotencyKey],
      );
      const row = recorded.rows[0];
      return {
        row: row ? {
          id: row.payment_id,
          invoice_id: draft.invoiceId,
          amount_idr: draft.amount,
          method: draft.method,
          external_reference: draft.reference,
          status: row.payment_status,
        } : null,
        replay: Boolean(row?.replay),
      };
    });
    response.status(result.replay ? 200 : 201).json({ payment: result.row, replay: result.replay });
  } catch (error) {
    if (error && typeof error === 'object') {
      const databaseError = error as { code?: string; message?: string };
      if (databaseError.code === '23505' || databaseError.message?.includes('idempotency key reused')) {
        response.status(409).json({ error: 'idempotency_key_reused_with_different_payload' });
        return;
      }
      if (databaseError.message?.includes('exceeds remaining invoice balance')) {
        response.status(409).json({ error: 'payment_exceeds_remaining_balance' });
        return;
      }
      if (databaseError.message?.includes('invoice not found')) {
        response.status(404).json({ error: 'invoice_not_found' });
        return;
      }
    }
    handleFinanceError(error, response, next);
  }
});


const validDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};


financeRouter.get('/admin/students', requireRoles(['admin'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const students = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        "SELECT id, full_name, email FROM public.app_users WHERE role='student' AND is_active=true ORDER BY full_name,id LIMIT 500",
      );
      return result.rows;
    });
    response.json({ students });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.get('/admin/packages', requireRoles(['admin'], 'finance_read_forbidden'), async (request, response, next) => {
  try {
    const packages = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `SELECT id,code,name,program,billing_cycle,amount_idr,version
           FROM public.finance_packages WHERE is_active=true ORDER BY program,name`,
      );
      return result.rows;
    });
    response.json({ packages });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/admin/invoices', requireRoles(['admin'], 'finance_invoice_issue_forbidden'), async (request, response, next) => {
  try {
    const body = request.body ?? {};
    const studentId = body.studentId;
    const packageId = body.packageId;
    const discount = body.discountAmount ?? 0;
    if (typeof studentId !== 'string' || !uuidPattern.test(studentId)
      || typeof packageId !== 'string' || !uuidPattern.test(packageId)
      || !validDate(body.periodStart) || !validDate(body.periodEnd) || !validDate(body.dueAt)
      || body.periodEnd < body.periodStart || !Number.isSafeInteger(discount) || discount < 0
      || typeof body.idempotencyKey !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(body.idempotencyKey)) {
      response.status(400).json({ error: 'invalid_invoice_payload' }); return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const issued = await client.query(
        'SELECT * FROM public.finance_issue_invoice($1,$2,$3,$4,$5,$6,$7)',
        [studentId, packageId, body.periodStart, body.periodEnd, body.dueAt, discount, body.idempotencyKey],
      );
      return issued.rows[0];
    });
    response.status(result?.replay ? 200 : 201).json({ invoice: result, replay: Boolean(result?.replay) });
  } catch (error) {
    if (error instanceof Error && error.message.includes('idempotency conflict')) {
      response.status(409).json({ error: 'idempotency_key_reused_with_different_payload' }); return;
    }
    if (error instanceof Error && (error.message.includes('active package not found') || error.message.includes('student not found'))) {
      response.status(404).json({ error: 'invoice_reference_not_found' }); return;
    }
    handleFinanceError(error, response, next);
  }
});

financeRouter.post('/admin/package-proposals', requireRoles(['admin'], 'finance_package_proposal_forbidden'), async (request, response, next) => {
  try {
    const body = request.body ?? {};
    const payload = body.package;
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    const key = body.idempotencyKey;
    if (body.proposalKind !== 'package_create'
      || !payload || typeof payload !== 'object' || Array.isArray(payload)
      || typeof payload.code !== 'string' || payload.code.trim().length < 2 || payload.code.trim().length > 40
      || typeof payload.name !== 'string' || payload.name.trim().length < 2 || payload.name.trim().length > 160
      || !['SD','SMP','TKA','special'].includes(payload.program)
      || !['monthly','quarterly','custom'].includes(payload.billingCycle)
      || !Number.isSafeInteger(payload.amountIdr) || payload.amountIdr <= 0
      || !Number.isSafeInteger(payload.version) || payload.version <= 0
      || reason.length < 3 || reason.length > 1000
      || typeof key !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
      response.status(400).json({ error: 'invalid_package_proposal_payload' }); return;
    }
    const normalized = {
      code: payload.code.trim(), name: payload.name.trim(), program: payload.program,
      billing_cycle: payload.billingCycle, amount_idr: String(payload.amountIdr), version: String(payload.version),
    };
    const result = await withUserContext(request.authUser!, async client => {
      const submitted = await client.query(
        'SELECT * FROM public.finance_submit_package_proposal($1,$2::jsonb,$3,$4)',
        ['package_create' === body.proposalKind ? 'package_create' : 'package_update', JSON.stringify(normalized), reason, key],
      );
      return submitted.rows[0];
    });
    response.status(result?.replay ? 200 : 201).json({ proposal: result, replay: Boolean(result?.replay) });
  } catch (error) {
    if (error instanceof Error && error.message.includes('idempotency conflict')) {
      response.status(409).json({ error: 'idempotency_key_reused_with_different_payload' }); return;
    }
    handleFinanceError(error, response, next);
  }
});

financeRouter.post('/admin/expenses', requireRoles(['admin'], 'finance_expense_proposal_forbidden'), async (request, response, next) => {
  try {
    const body = request.body ?? {};
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const payee = body.payee === undefined || body.payee === null ? null : typeof body.payee === 'string' ? body.payee.trim() : undefined;
    const key = body.idempotencyKey;
    if (category.length < 2 || category.length > 80 || description.length < 3 || description.length > 500
      || !Number.isSafeInteger(body.amountIdr) || body.amountIdr <= 0 || !validDate(body.expenseDate)
      || payee === undefined || (payee !== null && payee.length > 160)
      || typeof key !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
      response.status(400).json({ error: 'invalid_expense_payload' }); return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const submitted = await client.query(
        'SELECT * FROM public.finance_submit_expense($1,$2,$3,$4,$5,$6)',
        [category, description, body.amountIdr, body.expenseDate, payee, key],
      );
      return submitted.rows[0];
    });
    response.status(result?.replay ? 200 : 201).json({ expense: result, replay: Boolean(result?.replay) });
  } catch (error) {
    if (error instanceof Error && error.message.includes('idempotency conflict')) {
      response.status(409).json({ error: 'idempotency_key_reused_with_different_payload' }); return;
    }
    handleFinanceError(error, response, next);
  }
});

financeRouter.get('/owner/reconciliation', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const from = request.query.from;
    const to = request.query.to;
    if ((from !== undefined && !validDate(from)) || (to !== undefined && !validDate(to)) || (typeof from === 'string' && typeof to === 'string' && from > to)) {
      response.status(400).json({ error: 'invalid_reconciliation_period' }); return;
    }
    const report = await withUserContext(request.authUser!, async client => {
      const result = await client.query(
        `WITH ledger AS (
           SELECT COALESCE(sum(amount_idr) FILTER (WHERE entry_kind='income'),0)::bigint AS income,
                  COALESCE(sum(amount_idr) FILTER (WHERE entry_kind='expense'),0)::bigint AS expense,
                  count(*)::int AS entry_count
           FROM public.finance_cashbook_entries
           WHERE ($1::date IS NULL OR effective_at::date >= $1)
             AND ($2::date IS NULL OR effective_at::date <= $2)
         ), source AS (
           SELECT COALESCE(sum(p.amount_idr),0)::bigint AS income
           FROM public.payment_transactions p
           WHERE p.status='verified' AND p.transaction_kind='receipt'
             AND ($1::date IS NULL OR p.verified_at::date >= $1)
             AND ($2::date IS NULL OR p.verified_at::date <= $2)
         ), costs AS (
           SELECT COALESCE(sum(e.amount_idr),0)::bigint AS expense
           FROM public.finance_expenses e
           WHERE e.status='approved'
             AND ($1::date IS NULL OR e.expense_date >= $1)
             AND ($2::date IS NULL OR e.expense_date <= $2)
         )
         SELECT ledger.income AS ledger_income_idr, source.income AS verified_payment_income_idr,
                ledger.expense AS ledger_expense_idr, costs.expense AS approved_expense_idr,
                ledger.entry_count,
                (ledger.income-source.income)::bigint AS income_difference_idr,
                (ledger.expense-costs.expense)::bigint AS expense_difference_idr
         FROM ledger CROSS JOIN source CROSS JOIN costs`,
        [from ?? null, to ?? null],
      );
      return result.rows[0];
    });
    response.json({ reconciliation: report, balanced: Number(report.income_difference_idr) === 0 && Number(report.expense_difference_idr) === 0 });
  } catch (error) { handleFinanceError(error, response, next); }
});

financeRouter.post('/owner/notifications/dispatch', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const limit = request.body?.limit === undefined ? 100 : request.body.limit;
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      response.status(400).json({ error: 'invalid_outbox_batch_size' }); return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const dispatched = await client.query('SELECT * FROM public.finance_dispatch_notification_outbox($1)', [limit]);
      return dispatched.rows[0];
    });
    response.json({ dispatch: result });
  } catch (error) { handleFinanceError(error, response, next); }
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
           SELECT 'payment'::text AS kind, p.id, p.recorded_by AS requested_by, p.created_at,
                  p.amount_idr::text AS amount_idr, p.status, p.invoice_id::text AS reference_id,
                  jsonb_build_object('method',p.method,'external_reference',p.external_reference,
                    'evidence_count',(SELECT count(*) FROM public.payment_evidence ev WHERE ev.transaction_id=p.id)) AS details
             FROM public.payment_transactions p WHERE p.status = 'pending_verification'
           UNION ALL
           SELECT 'expense', e.id, e.requested_by, e.created_at,
                  e.amount_idr::text, e.status, NULL::text,
                  jsonb_build_object('category',e.category,'description',e.description,'expense_date',e.expense_date,
                    'payee',e.payee) AS details
             FROM public.finance_expenses e WHERE e.status = 'pending'
           UNION ALL
           SELECT 'settings', s.id, s.requested_by, s.created_at,
                  NULL::text, s.status, s.proposal_kind,
                  jsonb_build_object('payload',s.payload,'reason',s.reason) AS details
             FROM public.finance_settings_proposals s WHERE s.status = 'pending'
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

financeRouter.post('/owner/payments/:id/reject', requireRoles(['owner'], 'owner_required'), async (request, response, next) => {
  try {
    const rawId = request.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const reason = typeof request.body?.reason === 'string' ? request.body.reason.trim() : '';
    if (!uuidPattern.test(id) || reason.length < 3 || reason.length > 500) {
      response.status(400).json({ error: 'invalid_payment_rejection_payload' });
      return;
    }
    const result = await withUserContext(request.authUser!, async client => {
      const decision = await client.query(
        'SELECT * FROM public.finance_reject_payment($1, $2)',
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
    if (!/^\d{1,18}$/.test(notificationId)) {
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

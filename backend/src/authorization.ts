export type RoleAuthorizationDecision =
  | { allowed: true }
  | { allowed: false; status: 401 | 403; error: string };

/** Shared, deterministic role gate used by every protected role-specific router. */
export function authorizeRole(
  role: string | null | undefined,
  allowedRoles: readonly string[],
  forbiddenError = 'role_forbidden',
): RoleAuthorizationDecision {
  if (!role) return { allowed: false, status: 401, error: 'authentication_required' };
  if (!allowedRoles.includes(role)) return { allowed: false, status: 403, error: forbiddenError };
  return { allowed: true };
}

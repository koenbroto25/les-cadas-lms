/**
 * Produce a bounded diagnostic label without exposing exception messages,
 * SQL text, filesystem paths, connection strings, or credentials in logs.
 */
export function safeErrorLog(error: unknown): string {
  const rawName = error instanceof Error ? error.name : 'UnknownError';
  const name = /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(rawName) ? rawName : 'Error';
  return `API request failed (${name})`;
}

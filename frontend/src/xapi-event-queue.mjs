/**
 * Ordered, bounded-retry transport for H5P answered statements.
 * The caller creates the statement ID once; this queue reuses that exact payload.
 */
export function createXapiEventQueue({ send, onSuccess = () => {}, onError = () => {}, maxAttempts = 3 }) {
  let tail = Promise.resolve();
  const enqueue = statement => {
    const task = tail.then(async () => {
      let lastError;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
          const response = await send(statement);
          if (!response.ok) {
            const error = new Error(response.error || 'Hasil aktivitas gagal disimpan.');
            error.status = response.status;
            if (response.status >= 500 && attempt + 1 < maxAttempts) {
              lastError = error;
              continue;
            }
            throw error;
          }
          onSuccess(response.data ?? {});
          return response.data ?? {};
        } catch (error) {
          lastError = error instanceof Error ? error : new Error('Hasil aktivitas gagal disimpan.');
          if (error && typeof error === 'object' && 'status' in error && error.status < 500) break;
          if (attempt + 1 >= maxAttempts) break;
        }
      }
      onError(lastError ?? new Error('Hasil aktivitas gagal disimpan.'));
      throw lastError ?? new Error('Hasil aktivitas gagal disimpan.');
    });
    // Keep the queue alive after a failed item while returning its rejection to the caller.
    tail = task.catch(() => undefined);
    return task;
  };
  return { enqueue };
}

const fallbackRegistrations = new Map();
const registrationKey = materialId => 'les-cadas:h5p:registration:' + encodeURIComponent(materialId);

/**
 * Reuse one logical attempt across route unmounts and page reloads in the same tab.
 * A completed attempt is explicitly cleared only after its xAPI event is persisted.
 */
export function getOrCreateXapiRegistration(storage, materialId, createId = () => crypto.randomUUID()) {
  if (!materialId) throw new TypeError('materialId is required');
  const key = registrationKey(materialId);
  try {
    const existing = storage?.getItem(key);
    if (existing) return existing;
  } catch {
    // Storage can be disabled; the in-memory fallback still covers component remounts.
  }
  const existing = fallbackRegistrations.get(key);
  if (existing) return existing;
  const registration = createId();
  fallbackRegistrations.set(key, registration);
  try {
    storage?.setItem(key, registration);
  } catch {
    // Keep the registration in memory when session storage is unavailable.
  }
  return registration;
}

export function completeXapiRegistration(storage, materialId, registration) {
  if (!materialId || !registration) return false;
  const key = registrationKey(materialId);
  let current = fallbackRegistrations.get(key);
  try {
    current = storage?.getItem(key) ?? current;
  } catch {
    // Fall back to the in-memory value.
  }
  if (current !== registration) return false;
  fallbackRegistrations.delete(key);
  try {
    storage?.removeItem(key);
  } catch {
    // The next page reload may reuse this ID if storage removal is blocked.
  }
  return true;
}

/** Shared H5P dispatchers broadcast events globally; each player must accept only its own material. */
export function isXapiEventForMaterial(statement, materialId) {
  if (!statement || typeof statement !== 'object' || !materialId) return false;
  const object = statement.object;
  return Boolean(object && typeof object === 'object' && object.id === 'urn:les-cadas:h5p:' + materialId);
}

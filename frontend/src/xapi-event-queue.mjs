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

/** Shared H5P dispatchers broadcast events globally; each player must accept only its own material. */
export function isXapiEventForMaterial(statement, materialId) {
  if (!statement || typeof statement !== 'object' || !materialId) return false;
  const object = statement.object;
  return Boolean(object && typeof object === 'object' && object.id === 'urn:les-cadas:h5p:' + materialId);
}

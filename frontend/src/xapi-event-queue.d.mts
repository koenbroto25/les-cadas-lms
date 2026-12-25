export type XapiQueueResponse = { ok: boolean; status: number; error?: string; data?: Record<string, unknown> };
export function createXapiEventQueue(options: {
  send: (statement: unknown) => Promise<XapiQueueResponse>;
  onSuccess?: (data: Record<string, unknown>) => void;
  onError?: (error: Error) => void;
  maxAttempts?: number;
}): { enqueue(statement: unknown): Promise<Record<string, unknown>> };

export function isXapiEventForMaterial(
  statement: unknown,
  materialId: string | null | undefined
): boolean;

export function getOrCreateXapiRegistration(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined,
  materialId: string,
  createId?: () => string
): string;

export function completeXapiRegistration(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null | undefined,
  materialId: string,
  registration: string
): boolean;

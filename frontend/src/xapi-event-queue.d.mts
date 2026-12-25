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

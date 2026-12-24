export type SuccessEnvelope<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
};

export type ErrorEnvelope = {
  success: false;
  error: {
    code: string;
    message: string;
    details: readonly unknown[];
  };
};

export const successResponse = <T>(data: T, meta?: Record<string, unknown>): SuccessEnvelope<T> => ({
  success: true,
  data,
  ...(meta ? { meta } : {}),
});

export const errorResponse = (
  code: string,
  message: string,
  details: readonly unknown[] = [],
): ErrorEnvelope => ({
  success: false,
  error: { code, message, details },
});

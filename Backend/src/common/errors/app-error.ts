export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: readonly unknown[];
  public readonly expose: boolean;

  public constructor(
    statusCode: number,
    code: string,
    message: string,
    details: readonly unknown[] = [],
    expose = true,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.expose = expose;
  }
}

export const isAppError = (error: unknown): error is AppError => error instanceof AppError;

import { NextResponse } from "next/server";

export type ErrorCode =
  | "INVALID_URL"
  | "UNSUPPORTED_PLATFORM"
  | "PRIVATE_CONTENT"
  | "GEO_BLOCKED"
  | "RATE_LIMITED"
  | "CAPTCHA_REQUIRED"
  | "EXTRACTOR_FAILED"
  | "TIMEOUT"
  | "FILE_TOO_LARGE"
  | "DRM_NOT_SUPPORTED"
  | "UNAUTHORIZED"
  | "NOT_FOUND";

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    retryable: boolean;
  };
}

export function apiError(
  code: ErrorCode,
  message: string,
  statusCode: number = 400,
  retryable: boolean = false
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        retryable,
      },
    },
    { status: statusCode }
  );
}

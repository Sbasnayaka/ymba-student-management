import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function success(data: unknown, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function error(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json(
    { error: { code, message, details } },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return error("VALIDATION_ERROR", "Invalid input data", 400, err.issues);
  }
  
  console.error("[API ERROR]", err);
  
  // Never expose internal errors to the client in production
  const message = process.env.NODE_ENV === "development" && err instanceof Error 
    ? err.message 
    : "An unexpected error occurred.";

  return error("INTERNAL_SERVER_ERROR", message, 500);
}
/** User-safe error text. Postgres/PostgREST detail is appended only in development builds. */
export function errorMessage(error: unknown, fallback: string): string {
  const e = (error ?? {}) as { code?: unknown; message?: unknown };
  const code = typeof e.code === "string" ? e.code : "";
  let text = fallback;
  if (code === "42501") text = "You don't have permission for this action. Your access may have changed.";
  else if (code === "23505") text = "That record already exists.";
  else if (code === "PGRST116") text = "The record was not found or you no longer have access to it.";
  else if (error instanceof Error && /required|choose/i.test(error.message) && !code) text = error.message;
  if (import.meta.env.DEV && (code || e.message)) text += ` [dev: ${code} ${String(e.message ?? "")}]`;
  return text;
}
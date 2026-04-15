/** Stable `src` field for grep in Vercel / server logs. */
const SRC = "expenses-bff";

export type BffLogLevel = "info" | "warn" | "error";

/** Set `BFF_LOG=0` to silence BFF logs (e.g. noisy tests). */
export function bffLog(
  level: BffLogLevel,
  event: string,
  fields: Record<string, string | number | boolean | undefined> = {},
): void {
  if (process.env.BFF_LOG === "0") return;

  const payload: Record<string, unknown> = {
    src: SRC,
    ts: new Date().toISOString(),
    level,
    event,
    ...fields,
  };
  const line = JSON.stringify(payload);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** Shorten Clerk `userId` for logs without printing the full value. */
export function clerkIdPreview(id: string): string {
  const s = id.trim();
  if (s.length <= 22) return s;
  return `${s.slice(0, 14)}…${s.slice(-6)}`;
}

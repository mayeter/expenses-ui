/** Vercel / sunucu loglarında grep için sabit kaynak etiketi */
const SRC = "expenses-bff";

export type BffLogLevel = "info" | "warn" | "error";

/** `BFF_LOG=0` ile tüm BFF loglarını kapat (ör. gürültülü test). */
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

/** Clerk `userId` tam metnini loga basmadan korelasyon için kısaltır. */
export function clerkIdPreview(id: string): string {
  const s = id.trim();
  if (s.length <= 22) return s;
  return `${s.slice(0, 14)}…${s.slice(-6)}`;
}

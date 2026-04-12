import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

function upstreamRoot(): string {
  const base = process.env.EXPENSES_API_URL?.replace(/\/$/, "");
  if (!base) {
    throw new Error("EXPENSES_API_URL is not set");
  }
  return base;
}

async function proxy(req: NextRequest, segments: string[]): Promise<NextResponse> {
  if (segments.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.INTERNAL_API_SECRET?.trim() ?? "";
  const url = new URL(`${upstreamRoot()}/api/${segments.join("/")}`);
  url.search = req.nextUrl.search;

  const headers = new Headers();
  const ct = req.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  const accept = req.headers.get("accept");
  if (accept) headers.set("accept", accept);
  if (secret) {
    headers.set("X-Internal-Secret", secret);
    headers.set("X-Clerk-User-Id", userId);
  }

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: "no-store",
    redirect: "manual",
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.arrayBuffer();
  }

  let upstream: Response;
  try {
    upstream = await fetch(url.toString(), init);
  } catch {
    return NextResponse.json({ error: "Upstream unavailable" }, { status: 502 });
  }

  const out = new Headers();
  for (const name of ["content-type", "content-length", "cache-control"] as const) {
    const v = upstream.headers.get(name);
    if (v) out.set(name, v);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: out,
  });
}

type RouteCtx = { params: Promise<{ path: string[] }> };

async function handle(req: NextRequest, ctx: RouteCtx): Promise<NextResponse> {
  try {
    const { path } = await ctx.params;
    return await proxy(req, path ?? []);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Configuration error";
    if (msg.includes("EXPENSES_API_URL")) {
      return NextResponse.json({ error: msg }, { status: 500 });
    }
    throw e;
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
export const PUT = handle;
export const HEAD = handle;

import { NextRequest, NextResponse } from "next/server";

import { proxy, withConfigErrors } from "@/lib/bffProxy";

type RouteCtx = { params: Promise<{ path: string[] }> };

async function handle(req: NextRequest, ctx: RouteCtx): Promise<NextResponse> {
  return withConfigErrors(async () => {
    const { path } = await ctx.params;
    return proxy(req, path ?? []);
  });
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
export const PUT = handle;
export const HEAD = handle;

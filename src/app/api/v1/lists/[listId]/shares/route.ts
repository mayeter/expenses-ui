import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { bffLog } from "@/lib/bffLog";
import { proxy, withConfigErrors } from "@/lib/bffProxy";
import type { ListShare } from "@/lib/types";

/**
 * The Go API only knows Clerk user ids. These handlers translate between emails and ids,
 * everything else under `/api/v1` goes through the catch-all proxy.
 */

type RouteCtx = { params: Promise<{ listId: string }> };

/** Clerk's page size limit for user lookups. */
const CLERK_PAGE = 100;

async function findUserIdByEmail(email: string): Promise<string | null> {
  const clerk = await clerkClient();
  const { data } = await clerk.users.getUserList({ emailAddress: [email] });
  // Only a verified address proves ownership; otherwise anyone could claim someone else's email.
  const match = data.find((u) =>
    u.emailAddresses.some(
      (a) =>
        a.emailAddress.toLowerCase() === email &&
        a.verification?.status === "verified",
    ),
  );
  return match?.id ?? null;
}

async function emailsByUserId(ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const clerk = await clerkClient();
  for (let i = 0; i < ids.length; i += CLERK_PAGE) {
    const { data } = await clerk.users.getUserList({
      userId: ids.slice(i, i + CLERK_PAGE),
      limit: CLERK_PAGE,
    });
    for (const u of data) {
      const email = u.primaryEmailAddress?.emailAddress;
      if (email) out.set(u.id, email);
    }
  }
  return out;
}

export async function GET(req: NextRequest, ctx: RouteCtx): Promise<NextResponse> {
  return withConfigErrors(async () => {
    const { listId } = await ctx.params;
    const upstream = await proxy(req, ["lists", listId, "shares"]);
    if (!upstream.ok) return upstream;

    const shares = (await upstream.json()) as ListShare[];
    if (shares.length === 0) return NextResponse.json(shares);

    let emails = new Map<string, string>();
    try {
      emails = await emailsByUserId(shares.map((s) => s.shareeUserId));
    } catch (e) {
      // Existing shares must stay manageable while Clerk is unavailable; the UI falls back to the id.
      bffLog("warn", "bff_share_email_lookup_failed", {
        err: e instanceof Error ? e.message : String(e),
      });
    }
    return NextResponse.json(
      shares.map((s) => ({ ...s, shareeEmail: emails.get(s.shareeUserId) })),
    );
  });
}

export async function POST(req: NextRequest, ctx: RouteCtx): Promise<NextResponse> {
  return withConfigErrors(async () => {
    const { listId } = await ctx.params;
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json().catch(() => null)) as {
      email?: unknown;
      role?: unknown;
    } | null;
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email.includes("@")) {
      return new NextResponse("invalid_email", { status: 400 });
    }

    let shareeUserId: string | null;
    try {
      shareeUserId = await findUserIdByEmail(email);
    } catch (e) {
      bffLog("error", "bff_share_email_lookup_failed", {
        err: e instanceof Error ? e.message : String(e),
      });
      return new NextResponse("lookup_failed", { status: 502 });
    }
    if (!shareeUserId) return new NextResponse("user_not_found", { status: 404 });
    if (shareeUserId === userId) return new NextResponse("self_share", { status: 400 });

    return proxy(req, ["lists", listId, "shares"], { shareeUserId, role: body?.role });
  });
}

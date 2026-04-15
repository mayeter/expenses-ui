import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher(["/sign-in(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  await auth.protect();

  // Avoid relying on RSC `redirect()` from `/` alone: after Clerk sign-in the URL can stay on `/`
  // while the client prefetches `/lists`, leaving a blank shell until a full reload.
  const path = req.nextUrl.pathname;
  if (path === "/" || path === "") {
    const target = new URL("/lists", req.url);
    target.search = req.nextUrl.search;
    return NextResponse.redirect(target);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/",
    "/(api|trpc)(.*)",
  ],
};

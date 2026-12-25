import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/opengraph-image(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  // `/` is the public landing page; signed-in users go straight to the app.
  if (req.nextUrl.pathname === "/") {
    const { userId } = await auth();
    if (!userId) return NextResponse.next();
    const target = new URL("/lists", req.url);
    target.search = req.nextUrl.search;
    return NextResponse.redirect(target);
  }

  await auth.protect();
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/",
    "/(api|trpc)(.*)",
  ],
};

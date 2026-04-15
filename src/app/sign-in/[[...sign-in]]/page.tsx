import { SignIn } from "@clerk/nextjs";

/** Clerk + catch-all: avoid dev static-paths worker resolving a stale/missing vendor chunk. */
export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-8">
      <SignIn routing="path" path="/sign-in" />
    </div>
  );
}

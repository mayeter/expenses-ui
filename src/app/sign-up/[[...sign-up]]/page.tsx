import { SignUp } from "@clerk/nextjs";

/** Same reason as the sign-in page: keep the Clerk catch-all route dynamic. */
export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-8">
      <SignUp routing="path" path="/sign-up" />
    </div>
  );
}

import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-8">
      <SignIn routing="path" path="/sign-in" />
    </div>
  );
}

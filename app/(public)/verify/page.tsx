import type { Metadata } from "next";
import AuthLayout from "@/components/marketing/auth/AuthLayout";
import SecondStepForm from "@/components/marketing/auth/SecondStepForm";

// "/verify": the second step of signing in, for people who turned on
// two-step verification (Phase 3, Milestone 3.2). They've already proved
// their email (code or Google); now they type the code their authenticator
// app shows. proxy.ts sends people here, and only the right people: not
// signed in goes to Log in, already finished goes to the dashboard.

export const metadata: Metadata = { title: "Two-step verification", robots: { index: false } };

export default function VerifyPage() {
  return (
    <AuthLayout
      title="One more step"
      text="Your account uses two-step verification. Open your authenticator app for the code."
      footer={
        <form action="/auth/signout" method="post">
          Not your account?{" "}
          <button type="submit" className="font-medium text-signal underline-offset-4 hover:underline">
            Sign out
          </button>
        </form>
      }
    >
      <SecondStepForm />
    </AuthLayout>
  );
}

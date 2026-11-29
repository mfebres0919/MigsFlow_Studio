import type { Metadata } from "next";
import Link from "next/link";
import AuthLayout from "@/components/marketing/auth/AuthLayout";
import SignInForm from "@/components/marketing/auth/SignInForm";

// "/login". Signing in is passwordless (Phase 3, Milestone 3.1): a 6-digit
// code by email, or Google. Someone already signed in is sent straight to
// the dashboard by proxy.ts.

export const metadata: Metadata = { title: "Log in", alternates: { canonical: "/login" }, robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      text="Sign in to edit and publish your websites."
      footer={
        <>
          New to Studio?{" "}
          <Link href="/signup" className="font-medium text-signal underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm kind="login" />
    </AuthLayout>
  );
}

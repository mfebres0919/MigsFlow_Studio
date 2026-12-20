import type { Metadata } from "next";
import AuthLayout from "@/components/marketing/auth/AuthLayout";
import SignInForm from "@/components/marketing/auth/SignInForm";
import SwitchLink from "@/components/marketing/auth/SwitchLink";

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
          <SwitchLink to="/signup">Create an account</SwitchLink>
        </>
      }
    >
      <SignInForm kind="login" />
    </AuthLayout>
  );
}

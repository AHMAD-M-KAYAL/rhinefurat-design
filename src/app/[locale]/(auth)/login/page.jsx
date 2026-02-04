import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import Navbar from "@/components/site-nav/Navbar";

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <AuthShell
        titleKey="auth.login.title"
        subtitleKey="auth.login.subtitle"
      >
        <LoginForm />
      </AuthShell>
    </>
  );
}

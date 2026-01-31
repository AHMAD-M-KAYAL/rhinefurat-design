import AuthShell from "@/components/form/AuthShell";
import LoginForm from "@/components/form/LoginForm";
import Navbar from "@/components/navigation/Navbar";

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


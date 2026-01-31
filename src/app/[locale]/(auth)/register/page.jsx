import AuthShell from "@/components/form/AuthShell";
import RegisterForm from "@/components/form/RegisterForm";
import Navbar from "@/components/navigation/Navbar";

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <AuthShell
        titleKey="auth.register.title"
        subtitleKey="auth.register.subtitle"
      >
        <RegisterForm />
      </AuthShell>
    </>
  );
}


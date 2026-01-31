import AuthShell from "@/components/form/AuthShell";
import VerifyOtpForm from "@/components/form/VerifyOtpForm";

export default function VerifyOtpPage() {
  return (
    <AuthShell
      titleKey="auth.verify.title"
      subtitleKey="auth.verify.subtitle"
    >
      <VerifyOtpForm />
    </AuthShell>
  );
}


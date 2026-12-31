import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useSession } from "@/session/session-provider";
import { useSignIn } from "@/session/use-sign-in";

const VerifyScreen = () => {
  const { pendingEmail } = useSession();
  const { signUpWithEmail } = useSignIn();

  if (pendingEmail === null) {
    return <Redirect href="/email" />;
  }

  const handleVerified = () => {
    signUpWithEmail(pendingEmail);
  };

  return <VerifyEmailForm email={pendingEmail} onVerified={handleVerified} />;
};

export default VerifyScreen;

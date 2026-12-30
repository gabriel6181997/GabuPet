import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useSession } from "@/session/session-provider";
import { useSignIn } from "@/session/use-sign-in";

const VerifyScreen = () => {
  const { pendingEmail } = useSession();
  const { signUp } = useSignIn();

  const handleVerified = () => {
    signUp("email");
  };

  if (pendingEmail === null) {
    return <Redirect href="/email" />;
  }

  return <VerifyEmailForm email={pendingEmail} onVerified={handleVerified} />;
};

export default VerifyScreen;

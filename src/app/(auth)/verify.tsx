import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useSession } from "@/session/session-provider";
import { useEmailAuth } from "@/session/use-email-auth";

const VerifyScreen = () => {
  const { pendingVerification } = useSession();
  const { confirmCode, resendSignUpCode } = useEmailAuth();

  if (pendingVerification === null || pendingVerification.password === null) {
    return <Redirect href="/email" />;
  }

  const { email, password } = pendingVerification;

  const handleSubmit = (code: string) => {
    return confirmCode({ type: "signup", email, password, code });
  };

  const handleResend = () => {
    return resendSignUpCode(email);
  };

  return <VerifyEmailForm email={email} onResend={handleResend} onSubmit={handleSubmit} />;
};

export default VerifyScreen;

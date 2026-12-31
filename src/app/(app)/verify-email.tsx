import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useSession } from "@/session/session-provider";
import { goBack } from "@/utils/go-back";

/** メールアドレスを変えるときの確認（02d） */
const VerifyEmailScreen = () => {
  const { account, pendingEmail, updateAccount } = useSession();

  if (!account || pendingEmail === null) {
    return <Redirect href="/account" />;
  }

  const handleVerified = () => {
    updateAccount({ ...account, email: pendingEmail });
    goBack();
  };

  return <VerifyEmailForm email={pendingEmail} onVerified={handleVerified} />;
};

export default VerifyEmailScreen;

import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useSession } from "@/session/session-provider";
import { goBack } from "@/utils/go-back";

/** メールアドレスを変えるときの確認（02d）。まだ Supabase につないでいないので、コードは送らず、何を入れても進む */
const VerifyEmailScreen = () => {
  const { account, pendingVerification, updateAccount } = useSession();

  if (!account || pendingVerification === null) {
    return <Redirect href="/account" />;
  }

  const handleSubmit = () => {
    updateAccount({ ...account, email: pendingVerification.email });
    goBack();

    return Promise.resolve(null);
  };

  const handleResend = () => {
    return Promise.resolve(null);
  };

  return <VerifyEmailForm email={pendingVerification.email} onResend={handleResend} onSubmit={handleSubmit} />;
};

export default VerifyEmailScreen;

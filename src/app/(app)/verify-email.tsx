import { Redirect } from "expo-router";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { useFocusedRef } from "@/hooks/use-focused-ref";
import { useSession } from "@/session/session-provider";
import { useEmailChange } from "@/session/use-email-change";
import { goBack } from "@/utils/go-back";

/** メールアドレスを変えるときの確認（02d） */
const VerifyEmailScreen = () => {
  const { pendingVerification } = useSession();
  const { confirmCode, resendCode } = useEmailChange();
  const isFocusedRef = useFocusedRef();

  if (pendingVerification === null) {
    return <Redirect href="/account" />;
  }

  const { email } = pendingVerification;

  const handleSubmit = async (code: string) => {
    const errorKey = await confirmCode(email, code);

    // 確かめている間に自分で戻っていたら、さらに前の画面へは戻らない
    if (errorKey === null && isFocusedRef.current) {
      goBack();
    }

    return errorKey;
  };

  const handleResend = () => {
    return resendCode(email);
  };

  return <VerifyEmailForm email={email} isChange onResend={handleResend} onSubmit={handleSubmit} />;
};

export default VerifyEmailScreen;

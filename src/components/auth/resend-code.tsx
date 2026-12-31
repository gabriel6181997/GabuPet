import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Paragraph } from "@/components/ui/paragraph";
import { useCountdown } from "@/hooks/use-countdown";
import { type AuthErrorKey } from "@/session/auth-error";

/** Supabase は、続けて送れるまでに60秒あける決まりになっている */
const RESEND_INTERVAL_SECONDS = 60;

type ResendCodeProps = {
  /** 送れたら null、失敗したら画面に出す文のキーを返す */
  onResend: () => Promise<AuthErrorKey | null>;
};

/** 確認コードをもう一度送る。続けて送れないように、しばらく押せなくする */
export const ResendCode = (props: ResendCodeProps) => {
  const { t } = useTranslation();
  const { secondsLeft, restart } = useCountdown(RESEND_INTERVAL_SECONDS);
  const [isSending, setIsSending] = useState(false);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const isWaiting = secondsLeft > 0;

  const handleResendPress = async () => {
    setIsSending(true);
    setErrorKey(null);

    const nextErrorKey = await props.onResend();

    setIsSending(false);
    setErrorKey(nextErrorKey);

    if (nextErrorKey === null) {
      restart();
    }
  };

  return (
    <View className="items-center gap-0.5">
      {errorKey && <ErrorMessage message={t(errorKey)} />}
      <Button
        isDisabled={isWaiting}
        isLoading={isSending}
        label={t("auth.verify.resend")}
        variant="text"
        onPress={handleResendPress}
      />
      {isWaiting && <Paragraph text={t("auth.verify.resendIn", { seconds: secondsLeft })} variant="note" />}
    </View>
  );
};

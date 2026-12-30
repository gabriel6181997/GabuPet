import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { useCountdown } from "@/hooks/use-countdown";

/** Supabase は、続けて送れるまでに60秒あける決まりになっている */
const RESEND_INTERVAL_SECONDS = 60;

/** 確認コードをもう一度送る。続けて送れないように、しばらく押せなくする */
export const ResendCode = () => {
  const { t } = useTranslation();
  const { secondsLeft, restart } = useCountdown(RESEND_INTERVAL_SECONDS);
  const isWaiting = secondsLeft > 0;

  const handleResendPress = () => {
    restart();
  };

  return (
    <View className="items-center gap-0.5">
      <Button isDisabled={isWaiting} label={t("auth.verify.resend")} variant="text" onPress={handleResendPress} />
      {isWaiting && <Paragraph text={t("auth.verify.resendIn", { seconds: secondsLeft })} variant="note" />}
    </View>
  );
};

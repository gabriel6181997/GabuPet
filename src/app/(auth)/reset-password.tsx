import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { EmailField } from "@/components/auth/email-field";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { resetPasswordSchema } from "@/session/auth-schemas";
import { useSession } from "@/session/session-provider";

const ResetPasswordScreen = () => {
  const { t } = useTranslation();
  const { setPendingEmail } = useSession();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  const handleSubmitPress = () => {
    void handleSubmit((values) => {
      setPendingEmail(values.email);
      router.push("/new-password");
    })();
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.reset.title")} />}>
      <Paragraph text={t("auth.reset.lead")} />
      <EmailField control={control} name="email" />
      <Button label={t("auth.reset.sendCode")} onPress={handleSubmitPress} />
    </Screen>
  );
};

export default ResetPasswordScreen;

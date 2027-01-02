import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { EmailField } from "@/components/auth/email-field";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { resetPasswordSchema } from "@/session/auth-schemas";
import { useEmailAuth } from "@/session/use-email-auth";
import { submitForm } from "@/utils/submit-form";

const ResetPasswordScreen = () => {
  const { t } = useTranslation();
  const { sendResetCode } = useEmailAuth();
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  const handleSubmitPress = () => {
    void submitForm({ control, handleSubmit, setError }, async (values) => {
      const errorKey = await sendResetCode(values.email);

      if (errorKey === null) {
        router.push("/new-password");
      }

      return errorKey;
    });
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.reset.title")} />}>
      <Paragraph text={t("auth.reset.lead")} />
      <EmailField control={control} name="email" />
      <FormError control={control} />
      <Button isLoading={formState.isSubmitting} label={t("auth.reset.sendCode")} onPress={handleSubmitPress} />
    </Screen>
  );
};

export default ResetPasswordScreen;

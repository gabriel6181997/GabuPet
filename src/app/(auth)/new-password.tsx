import { zodResolver } from "@hookform/resolvers/zod";
import { Redirect } from "expo-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CodeField } from "@/components/auth/code-field";
import { PasswordField } from "@/components/auth/password-field";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { newPasswordSchema } from "@/session/auth-schemas";
import { useSession } from "@/session/session-provider";
import { useEmailAuth } from "@/session/use-email-auth";
import { submitForm } from "@/utils/submit-form";

const NewPasswordScreen = () => {
  const { t } = useTranslation();
  const { pendingVerification } = useSession();
  const { confirmCode } = useEmailAuth();
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { code: "", password: "" },
    mode: "onTouched",
  });

  if (pendingVerification === null) {
    return <Redirect href="/reset-password" />;
  }

  const { email } = pendingVerification;

  const handleSubmitPress = () => {
    void submitForm({ control, handleSubmit, setError }, async (values) => {
      const errorKey = await confirmCode({ type: "recovery", email, ...values });

      // コードの間違いは、コードの欄の下に出す
      if (errorKey === "error.code") {
        setError("code", { message: errorKey });

        return null;
      }

      return errorKey;
    });
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.reset.newTitle")} />}>
      <Paragraph text={t("auth.verify.lead", { email })} />
      <CodeField control={control} name="code" />
      <PasswordField
        control={control}
        isNew
        label={t("auth.reset.newPassword")}
        name="password"
        onSubmit={handleSubmitPress}
      />
      <FormError control={control} />
      <Button isLoading={formState.isSubmitting} label={t("auth.reset.submit")} onPress={handleSubmitPress} />
    </Screen>
  );
};

export default NewPasswordScreen;

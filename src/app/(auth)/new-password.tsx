import { zodResolver } from "@hookform/resolvers/zod";
import { Redirect } from "expo-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CodeField } from "@/components/auth/code-field";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { newPasswordSchema } from "@/session/auth-schemas";
import { useSession } from "@/session/session-provider";
import { useSignIn } from "@/session/use-sign-in";

const NewPasswordScreen = () => {
  const { t } = useTranslation();
  const { pendingEmail } = useSession();
  const { signIn } = useSignIn();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { code: "", password: "" },
    mode: "onTouched",
  });

  if (pendingEmail === null) {
    return <Redirect href="/reset-password" />;
  }

  const handleSubmitPress = () => {
    void handleSubmit(() => {
      signIn(pendingEmail);
    })();
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.reset.newTitle")} />}>
      <Paragraph text={t("auth.verify.lead", { email: pendingEmail })} />
      <CodeField control={control} name="code" />
      <PasswordField
        control={control}
        isNew
        label={t("auth.reset.newPassword")}
        name="password"
        onSubmit={handleSubmitPress}
      />
      <Button label={t("auth.reset.submit")} onPress={handleSubmitPress} />
    </Screen>
  );
};

export default NewPasswordScreen;

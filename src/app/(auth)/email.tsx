import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { EmailField } from "@/components/auth/email-field";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { signInSchema, signUpSchema } from "@/session/auth-schemas";
import { useSession } from "@/session/session-provider";
import { useSignIn } from "@/session/use-sign-in";

type Mode = "signUp" | "signIn";

const handleForgotPress = () => {
  router.push("/reset-password");
};

const EmailScreen = () => {
  const { t } = useTranslation();
  const { setPendingEmail } = useSession();
  const { signIn } = useSignIn();
  const [mode, setMode] = useState<Mode>("signUp");
  const isSignUp = mode === "signUp";
  const { control, handleSubmit, clearErrors } = useForm({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    // パスワードの決まりが違うので、前の切り替えで出たエラーは消す
    clearErrors();
  };

  const handleSubmitPress = () => {
    void handleSubmit((values) => {
      if (isSignUp) {
        setPendingEmail(values.email);
        router.push("/verify");
      } else {
        signIn(values.email);
      }
    })();
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.continueWithEmail")} />}>
      <SegmentedControl
        options={[
          { value: "signUp", label: t("auth.signUp") },
          { value: "signIn", label: t("auth.signIn") },
        ]}
        value={mode}
        onChange={handleModeChange}
      />
      <EmailField control={control} name="email" />
      {/* 端末の自動入力の種類が変わるので、切り替えたら作り直す */}
      <PasswordField
        key={mode}
        control={control}
        isNew={isSignUp}
        label={t("auth.password")}
        name="password"
        onSubmit={handleSubmitPress}
      />
      <Button label={isSignUp ? t("auth.signUpAction") : t("auth.signIn")} onPress={handleSubmitPress} />
      <Button label={t("auth.forgotPassword")} variant="text" onPress={handleForgotPress} />
    </Screen>
  );
};

export default EmailScreen;

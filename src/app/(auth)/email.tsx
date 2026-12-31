import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { EmailField } from "@/components/auth/email-field";
import { PasswordField } from "@/components/auth/password-field";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { signInSchema, signUpSchema } from "@/session/auth-schemas";
import { useEmailAuth } from "@/session/use-email-auth";

type Mode = "signUp" | "signIn";

const EmailScreen = () => {
  const { t } = useTranslation();
  const { signUp, signIn } = useEmailAuth();
  const [mode, setMode] = useState<Mode>("signUp");
  const isSignUp = mode === "signUp";
  const { control, handleSubmit, clearErrors, setError, formState } = useForm({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    // パスワードの決まりが違うので、前の切り替えで出たエラーは消す
    clearErrors();
  };

  const handleForgotPress = () => {
    // 戻ってきたときに、前のログインの失敗が残らないようにする
    clearErrors();
    router.push("/reset-password");
  };

  const handleSubmitPress = () => {
    // キーボードの「完了」からも送れるので、送信中に押されたときは何もしない
    if (formState.isSubmitting) {
      return;
    }

    void handleSubmit(async (values) => {
      const result = isSignUp ? await signUp(values) : await signIn(values);

      if (result === "needsCode" || (isSignUp && result === null)) {
        router.push("/verify");
      } else if (result) {
        setError("root", { message: result });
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
      <FormError control={control} />
      <Button
        isLoading={formState.isSubmitting}
        label={isSignUp ? t("auth.signUpAction") : t("auth.signIn")}
        onPress={handleSubmitPress}
      />
      <Button label={t("auth.forgotPassword")} variant="text" onPress={handleForgotPress} />
    </Screen>
  );
};

export default EmailScreen;

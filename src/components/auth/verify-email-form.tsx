import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CodeField } from "@/components/auth/code-field";
import { ResendCode } from "@/components/auth/resend-code";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type AuthErrorKey } from "@/session/auth-error";
import { verifySchema } from "@/session/auth-schemas";
import { submitForm } from "@/utils/submit-form";

type VerifyEmailFormProps = {
  email: string;
  /** ログインしたままメールアドレスを変えるとき。新規登録の人への案内は出さない */
  isChange?: boolean;
  /** どちらも、うまくいけば null、失敗したら画面に出す文のキーを返す */
  onSubmit: (code: string) => Promise<AuthErrorKey | null>;
  onResend: () => Promise<AuthErrorKey | null>;
};

/** メールの確認。新規登録と、メールアドレスを変えるときの両方で使う */
export const VerifyEmailForm = (props: VerifyEmailFormProps) => {
  const { t } = useTranslation();
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
    mode: "onTouched",
  });

  const handleSubmitPress = () => {
    void submitForm({ control, handleSubmit, setError }, async (values) => {
      const errorKey = await props.onSubmit(values.code);

      // コードの間違いは、コードの欄の下に出す
      if (errorKey === "error.code") {
        setError("code", { message: errorKey });

        return null;
      }

      return errorKey;
    });
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.verify.title")} />}>
      <Paragraph text={t("auth.verify.lead", { email: props.email })} />
      <CodeField control={control} name="code" />
      <FormError control={control} />
      <Button isLoading={formState.isSubmitting} label={t("auth.verify.submit")} onPress={handleSubmitPress} />
      <ResendCode onResend={props.onResend} />
      <Paragraph text={t(props.isChange ? "auth.verify.helpChange" : "auth.verify.help")} variant="note" />
    </Screen>
  );
};

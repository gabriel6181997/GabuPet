import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CodeField } from "@/components/auth/code-field";
import { ResendCode } from "@/components/auth/resend-code";
import { Button } from "@/components/ui/button";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { verifySchema } from "@/session/auth-schemas";

type VerifyEmailFormProps = {
  email: string;
  onVerified: () => void;
};

/** メールの確認。新規登録と、メールアドレスを変えるときの両方で使う */
export const VerifyEmailForm = (props: VerifyEmailFormProps) => {
  const { t } = useTranslation();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
    mode: "onTouched",
  });

  const handleSubmitPress = () => {
    void handleSubmit(() => {
      props.onVerified();
    })();
  };

  return (
    <Screen header={<ScreenHeader title={t("auth.verify.title")} />}>
      <Paragraph text={t("auth.verify.lead", { email: props.email })} />
      <CodeField control={control} name="code" />
      <Button label={t("auth.verify.submit")} onPress={handleSubmitPress} />
      <ResendCode />
      <Paragraph text={t("auth.verify.help")} variant="note" />
    </Screen>
  );
};

import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";

import { EmailField } from "@/components/auth/email-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { createAccountSchema } from "@/session/account-schema";
import { type Account, type Owner, useSession } from "@/session/session-provider";

type AccountFormProps = { account: Account; owner: Owner };

/** お名前とメールアドレス。変えたときだけ、保存のボタンを出す */
export const AccountForm = (props: AccountFormProps) => {
  const { t } = useTranslation();
  const { saveOwner, startVerification } = useSession();
  const currentEmail = props.account.email ?? "";
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(createAccountSchema(props.account.email !== null)),
    defaultValues: { name: props.owner.name, email: currentEmail },
    mode: "onTouched",
  });
  const [name, email] = useWatch({ control, name: ["name", "email"] });
  const hasChanges = name.trim() !== props.owner.name || email.trim() !== currentEmail;

  const handleSavePress = () => {
    void handleSubmit((values) => {
      Keyboard.dismiss();
      saveOwner({ ...props.owner, name: values.name });

      // 新しいメールアドレスは、届いたコードを入力してもらってから切り替える
      if (values.email !== currentEmail) {
        startVerification({ email: values.email, password: null });
        router.push("/verify-email");
      }
    })();
  };

  return (
    <>
      <FormTextField
        control={control}
        inputProps={{ autoComplete: "name" }}
        label={t("account.name")}
        name="name"
        placeholder={t("onboarding.name.placeholder")}
      />
      <EmailField control={control} name="email" />
      {hasChanges && <Button label={t("common.saveChanges")} onPress={handleSavePress} />}
    </>
  );
};

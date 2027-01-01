import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect, useEffectEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";

import { EmailField } from "@/components/auth/email-field";
import { FormError } from "@/components/form/form-error";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { useFocusedRef } from "@/hooks/use-focused-ref";
import { createAccountSchema } from "@/session/account-schema";
import { type Account, type Owner } from "@/session/session-provider";
import { useEmailChange } from "@/session/use-email-change";
import { useOwner } from "@/session/use-owner";

type AccountFormProps = { account: Account; owner: Owner };

/** お名前とメールアドレス。変えたときだけ、保存のボタンを出す */
export const AccountForm = (props: AccountFormProps) => {
  const { t } = useTranslation();
  const { sendCode } = useEmailChange();
  const { changeName } = useOwner();
  const isFocusedRef = useFocusedRef();
  const currentEmail = props.account.email ?? "";
  const { suggestedEmail } = props.account;
  const { control, handleSubmit, setError, setValue, getValues, formState } = useForm({
    resolver: zodResolver(createAccountSchema(props.account.email !== null)),
    defaultValues: { name: props.owner.name, email: suggestedEmail ?? currentEmail },
    mode: "onTouched",
  });
  const [name, email] = useWatch({ control, name: ["name", "email"] });
  const hasChanges = name.trim() !== props.owner.name || email.trim().toLowerCase() !== currentEmail;

  const handleSuggested = useEffectEvent((nextEmail: string) => {
    if (getValues("email") === "") {
      setValue("email", nextEmail);
    }
  });

  // この画面で Google を連携したとき。自分で入力していたら、そちらを残す
  useEffect(() => {
    if (suggestedEmail !== null) {
      handleSuggested(suggestedEmail);
    }
  }, [suggestedEmail]);

  const handleSavePress = () => {
    void handleSubmit(async (values) => {
      Keyboard.dismiss();

      const errorKey = values.name === props.owner.name ? null : await changeName(values.name);

      if (errorKey) {
        setError("root", { message: errorKey });

        return;
      }

      if (values.email === currentEmail) {
        return;
      }

      // 新しいメールアドレスは、届いたコードを入力してもらってから切り替える
      const result = await sendCode(values.email);

      if (result === "needsCode") {
        if (isFocusedRef.current) {
          router.push("/verify-email");
        }
      } else if (result) {
        setError(result === "error.emailInUse" ? "email" : "root", { message: result });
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
      <EmailField
        control={control}
        hint={email === suggestedEmail ? t("account.suggestedEmailHint") : undefined}
        name="email"
      />
      {hasChanges && (
        <>
          <FormError control={control} />
          <Button isLoading={formState.isSubmitting} label={t("common.saveChanges")} onPress={handleSavePress} />
        </>
      )}
    </>
  );
};

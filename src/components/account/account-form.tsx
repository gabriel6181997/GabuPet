import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect, useEffectEvent, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";

import { EmailField } from "@/components/auth/email-field";
import { FormError } from "@/components/form/form-error";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { useFocusedRef } from "@/hooks/use-focused-ref";
import { createAccountSchema } from "@/session/account-schema";
import { type Account, type Owner } from "@/session/types";
import { useEmailChange } from "@/session/use-email-change";
import { useOwner } from "@/session/use-owner";
import { submitForm } from "@/utils/submit-form";

type AccountFormProps = { account: Account; owner: Owner };

/** お名前とメールアドレス。変えたときだけ、保存のボタンを出す */
export const AccountForm = (props: AccountFormProps) => {
  const { t } = useTranslation();
  const { sendCode } = useEmailChange();
  const { changeName } = useOwner();
  const isFocusedRef = useFocusedRef();
  const currentEmail = props.account.email ?? "";
  const { suggestedEmail } = props.account;
  /** 何も入力していないときに、欄に出すアドレス */
  const initialEmail = suggestedEmail ?? currentEmail;
  const shownEmailRef = useRef(initialEmail);
  const { control, handleSubmit, setError, setValue, getValues, formState } = useForm({
    resolver: zodResolver(createAccountSchema(props.account.email !== null)),
    defaultValues: { name: props.owner.name, email: initialEmail },
    mode: "onTouched",
  });
  const [name, email] = useWatch({ control, name: ["name", "email"] });
  const hasChanges = name.trim() !== props.owner.name || email.trim().toLowerCase() !== currentEmail;

  const handleInitialEmailChange = useEffectEvent((nextEmail: string) => {
    if (getValues("email") === shownEmailRef.current) {
      setValue("email", nextEmail);
    }

    shownEmailRef.current = nextEmail;
  });

  // この画面で連携や解除をして、アドレスや候補が変わったとき。自分で入力していたら、そちらを残す
  useEffect(() => {
    handleInitialEmailChange(initialEmail);
  }, [initialEmail]);

  const handleSavePress = () => {
    void submitForm({ control, handleSubmit, setError }, async (values) => {
      Keyboard.dismiss();

      const errorKey = values.name === props.owner.name ? null : await changeName(values.name);

      if (errorKey !== null || values.email === currentEmail) {
        return errorKey;
      }

      // 新しいメールアドレスは、届いたコードを入力してもらってから切り替える
      const result = await sendCode(values.email);

      if (result === "needsCode") {
        if (isFocusedRef.current) {
          router.push("/verify-email");
        }

        return null;
      }

      if (result === "error.emailInUse") {
        setError("email", { message: result });

        return null;
      }

      return result;
    });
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

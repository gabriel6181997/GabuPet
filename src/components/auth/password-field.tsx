import { type Control, type FieldPathByValue, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormTextField } from "@/components/form/form-text-field";

type PasswordFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, string>;
  label: string;
  /** 新しく決めるパスワードか。決まりの説明を出し、端末に強いパスワードを提案してもらう */
  isNew: boolean;
  onSubmit: () => void;
};

export const PasswordField = <T extends FieldValues>(props: PasswordFieldProps<T>) => {
  const { t } = useTranslation();

  return (
    <FormTextField
      control={props.control}
      hint={props.isNew ? t("auth.passwordRule") : undefined}
      inputProps={{
        autoCapitalize: "none",
        autoComplete: props.isNew ? "new-password" : "current-password",
        autoCorrect: false,
        onSubmitEditing: props.onSubmit,
        returnKeyType: "done",
        secureTextEntry: true,
      }}
      label={props.label}
      name={props.name}
    />
  );
};

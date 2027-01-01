import { type Control, type FieldPathByValue, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormTextField } from "@/components/form/form-text-field";

type EmailFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, string>;
  hint?: string;
};

export const EmailField = <T extends FieldValues>(props: EmailFieldProps<T>) => {
  const { t } = useTranslation();

  return (
    <FormTextField
      control={props.control}
      hint={props.hint}
      inputProps={{
        autoCapitalize: "none",
        autoComplete: "email",
        autoCorrect: false,
        inputMode: "email",
      }}
      label={t("auth.email")}
      name={props.name}
    />
  );
};

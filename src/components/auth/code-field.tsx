import { type Control, type FieldPathByValue, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormTextField } from "@/components/form/form-text-field";
import { formatCode } from "@/session/auth-schemas";

type CodeFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, string>;
};

/** メールで届いた6桁のコードの欄 */
export const CodeField = <T extends FieldValues>(props: CodeFieldProps<T>) => {
  const { t } = useTranslation();

  return (
    <FormTextField
      control={props.control}
      format={formatCode}
      inputProps={{ autoComplete: "one-time-code", autoFocus: true, inputMode: "numeric" }}
      label={t("auth.verify.code")}
      name={props.name}
      variant="code"
    />
  );
};

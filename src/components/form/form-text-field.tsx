import { type ComponentProps } from "react";
import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";
import { type TextInputInstance } from "react-native";

import { TextField } from "@/components/ui/text-field";
import { useFieldError } from "@/hooks/use-field-error";

type FormTextFieldProps<T extends FieldValues, V> = Omit<
  ComponentProps<typeof TextField>,
  "value" | "onChangeText" | "onBlur" | "error" | "onInputRef"
> & {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  name: FieldPathByValue<T, string>;
  /** 数字だけにするなど、入力した文字を直してから入れる */
  format?: (text: string) => string;
};

/** フォームにつないだ文字の入力欄 */
export const FormTextField = <T extends FieldValues, V>(props: FormTextFieldProps<T, V>) => {
  const { field, fieldState } = useController({ control: props.control, name: props.name });
  const error = useFieldError(fieldState.error);

  const handleChangeText = (text: string) => {
    field.onChange(props.format ? props.format(text) : text);
  };

  const handleBlur = () => {
    field.onBlur();
  };

  // 入力チェックに失敗したときに、カーソルを移せるようにする
  const handleInputRef = (input: TextInputInstance | null) => {
    field.ref(input);
  };

  return (
    <TextField
      action={props.action}
      className={props.className}
      error={error}
      hint={props.hint}
      inputProps={props.inputProps}
      isMultiline={props.isMultiline}
      label={props.label}
      labelBadge={props.labelBadge}
      placeholder={props.placeholder}
      value={field.value}
      variant={props.variant}
      onBlur={handleBlur}
      onChangeText={handleChangeText}
      onInputRef={handleInputRef}
    />
  );
};

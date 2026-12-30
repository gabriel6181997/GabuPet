import { type ComponentProps } from "react";
import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { DateField } from "@/components/ui/date-field";
import { useFieldError } from "@/hooks/use-field-error";
import { type DateString } from "@/utils/date";

type FormDateFieldProps<T extends FieldValues, V> = Omit<
  ComponentProps<typeof DateField>,
  "value" | "onChange" | "error"
> & {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  name: FieldPathByValue<T, DateString | null>;
};

/** フォームにつないだ日付の欄 */
export const FormDateField = <T extends FieldValues, V>(props: FormDateFieldProps<T, V>) => {
  const { field, fieldState } = useController({ control: props.control, name: props.name });
  const error = useFieldError(fieldState.error);

  const handleChange = (date: DateString) => {
    field.onChange(date);
  };

  return (
    <DateField
      className={props.className}
      error={error}
      formatValue={props.formatValue}
      hint={props.hint}
      label={props.label}
      maximumDate={props.maximumDate}
      minimumDate={props.minimumDate}
      value={field.value}
      onChange={handleChange}
    />
  );
};

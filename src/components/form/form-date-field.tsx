import { type ComponentProps } from "react";
import { type Control, type FieldPath, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { DateField } from "@/components/ui/date-field";
import { useFieldError } from "@/hooks/use-field-error";
import { type DateString } from "@/utils/date";

type FormDateFieldProps<T extends FieldValues, V> = Omit<
  ComponentProps<typeof DateField>,
  "value" | "onChange" | "onClear" | "isClearable" | "error"
> & {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  name: FieldPathByValue<T, DateString | null>;
  /** 任意の欄。選んだ日付を消せるようにする */
  isOptional?: boolean;
  /** この欄を変えたときに、一緒に確かめ直す欄 */
  deps?: FieldPath<T>[];
};

/** フォームにつないだ日付の欄 */
export const FormDateField = <T extends FieldValues, V>(props: FormDateFieldProps<T, V>) => {
  const { field, fieldState } = useController({
    control: props.control,
    name: props.name,
    rules: { deps: props.deps },
  });
  const error = useFieldError(fieldState.error);

  const handleChange = (date: DateString) => {
    field.onChange(date);
  };

  const handleClear = () => {
    field.onChange(null);
  };

  return (
    <DateField
      className={props.className}
      error={error}
      formatValue={props.formatValue}
      hint={props.hint}
      isClearable={props.isOptional}
      label={props.label}
      labelBadge={props.labelBadge}
      placeholder={props.placeholder}
      maximumDate={props.maximumDate}
      minimumDate={props.minimumDate}
      value={field.value}
      onChange={handleChange}
      onClear={handleClear}
    />
  );
};

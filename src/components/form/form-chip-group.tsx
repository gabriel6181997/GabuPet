import { type Control, type FieldPath, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { ChipGroup, type ChipOption } from "@/components/ui/chip-group";
import { FormField } from "@/components/ui/form-field";
import { useFieldError } from "@/hooks/use-field-error";

type FormChipGroupProps<T extends FieldValues, O, V extends string> = {
  /** O は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, O>;
  name: FieldPathByValue<T, V | null>;
  label: string;
  /** この欄を変えたときに、一緒に確かめ直す欄 */
  deps?: FieldPath<T>[];
  options: readonly ChipOption<V>[];
};

/** フォームにつないだ、1つだけ選ぶチップ */
export const FormChipGroup = <T extends FieldValues, O, V extends string>(props: FormChipGroupProps<T, O, V>) => {
  const { field, fieldState } = useController({
    control: props.control,
    name: props.name,
    rules: { deps: props.deps },
  });
  const error = useFieldError(fieldState.error);

  const handleChange = (value: V) => {
    field.onChange(value);
  };

  return (
    <FormField error={error} label={props.label}>
      <ChipGroup accessibilityLabel={props.label} options={props.options} value={field.value} onChange={handleChange} />
    </FormField>
  );
};

import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { ChipGroup, type ChipOption } from "@/components/ui/chip-group";
import { FormField } from "@/components/ui/form-field";
import { useFieldError } from "@/hooks/use-field-error";

type FormChipGroupProps<T extends FieldValues, V extends string> = {
  control: Control<T>;
  name: FieldPathByValue<T, V | null>;
  label: string;
  options: readonly ChipOption<V>[];
};

/** フォームにつないだ、1つだけ選ぶチップ */
export const FormChipGroup = <T extends FieldValues, V extends string>(props: FormChipGroupProps<T, V>) => {
  const { field, fieldState } = useController({ control: props.control, name: props.name });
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

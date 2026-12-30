import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { type ChipOption, MultiChipGroup } from "@/components/ui/chip-group";
import { FormField } from "@/components/ui/form-field";
import { useFieldError } from "@/hooks/use-field-error";

type FormMultiChipGroupProps<T extends FieldValues, O, V extends string> = {
  /** O は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, O>;
  name: FieldPathByValue<T, V[]>;
  label: string;
  options: readonly ChipOption<V>[];
};

/** フォームにつないだ、いくつでも選べるチップ */
export const FormMultiChipGroup = <T extends FieldValues, O, V extends string>(
  props: FormMultiChipGroupProps<T, O, V>,
) => {
  const { field, fieldState } = useController({ control: props.control, name: props.name });
  const error = useFieldError(fieldState.error);

  const handleChange = (values: V[]) => {
    field.onChange(values);
  };

  return (
    <FormField error={error} label={props.label}>
      <MultiChipGroup
        accessibilityLabel={props.label}
        options={props.options}
        values={field.value}
        onChange={handleChange}
      />
    </FormField>
  );
};

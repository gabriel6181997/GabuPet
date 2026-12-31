import { type Control, type FieldPathByValue, type FieldValues, useController } from "react-hook-form";

import { type IconName } from "@/components/ui/icon";
import { ToggleRow } from "@/components/ui/toggle-row";

type FormToggleRowProps<T extends FieldValues, V> = {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  name: FieldPathByValue<T, boolean>;
  title: string;
  description?: string;
  icon?: IconName;
};

/** フォームにつないだ、オン・オフの行 */
export const FormToggleRow = <T extends FieldValues, V>(props: FormToggleRowProps<T, V>) => {
  const { field } = useController({ control: props.control, name: props.name });

  const handleChange = (isOn: boolean) => {
    field.onChange(isOn);
  };

  return (
    <ToggleRow
      description={props.description}
      icon={props.icon}
      isOn={field.value}
      title={props.title}
      onChange={handleChange}
    />
  );
};

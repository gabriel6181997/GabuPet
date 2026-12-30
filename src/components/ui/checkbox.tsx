import { Pressable } from "react-native";

import { Icon } from "@/components/ui/icon";

type CheckboxProps = {
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  accessibilityLabel: string;
};

/** 四角いチェック。横の文は、置く場所ごとに書く */
export const Checkbox = (props: CheckboxProps) => {
  const handlePress = () => {
    props.onChange(!props.isChecked);
  };

  return (
    <Pressable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: props.isChecked }}
      className={`size-5.5 items-center justify-center rounded-[7px] active:opacity-60 ${props.isChecked ? "bg-primary" : "border-2 border-foreground-muted bg-surface"}`}
      hitSlop={12}
      onPress={handlePress}
    >
      {props.isChecked && <Icon name="check" size={15} colorClassName="accent-white" />}
    </Pressable>
  );
};

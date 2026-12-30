import { Pressable, Text } from "react-native";

import { Icon } from "@/components/ui/icon";
import { type BreedCode, type BreedOption } from "@/pets/breeds";

type BreedRowProps = {
  option: BreedOption;
  isSelected: boolean;
  /** まとまりの最初と最後だけ、角を丸くする */
  isFirst: boolean;
  isLast: boolean;
  onSelect: (breed: BreedCode) => void;
};

/** 猫種・犬種の一覧の1行。一覧が長いので、まとめてカードに入れずに、1行ずつ枠を描く */
export const BreedRow = (props: BreedRowProps) => {
  const handlePress = () => {
    props.onSelect(props.option.code);
  };

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: props.isSelected }}
      className={`min-h-12 flex-row items-center gap-2.5 border-x border-b border-border bg-surface px-4.5 py-3 active:bg-surface-muted ${props.isFirst ? "rounded-t-[18px] border-t" : ""} ${props.isLast ? "rounded-b-[18px]" : ""}`}
      onPress={handlePress}
    >
      <Text
        className={`flex-1 text-[15px] ${props.isSelected ? "font-rounded-black text-primary" : "font-rounded-bold text-foreground"}`}
      >
        {props.option.label}
      </Text>
      {props.isSelected && <Icon name="check" size={20} colorClassName="accent-accent" />}
    </Pressable>
  );
};

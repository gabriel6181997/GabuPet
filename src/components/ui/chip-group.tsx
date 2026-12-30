import { Pressable, Text, View } from "react-native";

export type ChipOption<T extends string> = { value: T; label: string };

type ChipProps = {
  label: string;
  isSelected: boolean;
  role: "radio" | "checkbox";
  onPress: () => void;
};

const Chip = (props: ChipProps) => {
  return (
    <Pressable
      accessibilityRole={props.role}
      accessibilityState={{ checked: props.isSelected }}
      className={`min-h-10 justify-center rounded-full border-[1.5px] px-4 active:opacity-80 ${props.isSelected ? "border-primary bg-primary" : "border-border bg-surface"}`}
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={props.onPress}
    >
      <Text className={`font-rounded-bold text-[13px] ${props.isSelected ? "text-white" : "text-foreground-sub"}`}>
        {props.label}
      </Text>
    </Pressable>
  );
};

type ChipGroupProps<T extends string> = {
  options: readonly ChipOption<T>[];
  /** まだ選んでいないときは null */
  value: T | null;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** 1つだけ選ぶチップ */
export const ChipGroup = <T extends string>(props: ChipGroupProps<T>) => {
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="radiogroup"
      className="flex-row flex-wrap gap-2"
    >
      {props.options.map((option) => {
        const handlePress = () => {
          props.onChange(option.value);
        };

        return (
          <Chip
            key={option.value}
            isSelected={option.value === props.value}
            label={option.label}
            role="radio"
            onPress={handlePress}
          />
        );
      })}
    </View>
  );
};

type MultiChipGroupProps<T extends string> = {
  options: readonly ChipOption<T>[];
  values: readonly T[];
  onChange: (values: T[]) => void;
  accessibilityLabel?: string;
};

/** いくつでも選べるチップ（お薬の「朝・夜」など） */
export const MultiChipGroup = <T extends string>(props: MultiChipGroupProps<T>) => {
  return (
    <View accessibilityLabel={props.accessibilityLabel} className="flex-row flex-wrap gap-2">
      {props.options.map((option) => {
        const isSelected = props.values.includes(option.value);

        // 押した順ではなく、選択肢の並び順で返す
        const handlePress = () => {
          const nextOptions = props.options.filter((other) => {
            return other.value === option.value ? !isSelected : props.values.includes(other.value);
          });

          props.onChange(
            nextOptions.map((other) => {
              return other.value;
            }),
          );
        };

        return (
          <Chip key={option.value} isSelected={isSelected} label={option.label} role="checkbox" onPress={handlePress} />
        );
      })}
    </View>
  );
};

import { Pressable, Text, View } from "react-native";

type RadioOption<T extends string> = { value: T; label: string; description?: string };

type RadioListProps<T extends string> = {
  options: readonly RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** 1つだけ選ぶ、縦に並んだ一覧 */
export const RadioList = <T extends string>(props: RadioListProps<T>) => {
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="radiogroup"
      className="overflow-hidden rounded-[20px] border border-border bg-surface px-3.5 py-0.5"
    >
      {props.options.map((option, index) => {
        const isSelected = option.value === props.value;

        const handlePress = () => {
          props.onChange(option.value);
        };

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            className={`min-h-12 flex-row items-center gap-3 py-3 active:opacity-60 ${index > 0 ? "border-t border-border" : ""}`}
            onPress={handlePress}
          >
            <View className="flex-1 gap-0.5">
              <Text className="font-rounded-bold text-[15px] text-foreground">{option.label}</Text>
              {option.description !== undefined && (
                <Text className="font-rounded-medium text-xs text-foreground-muted">{option.description}</Text>
              )}
            </View>
            <View
              className={`size-5.5 items-center justify-center rounded-full border-2 ${isSelected ? "border-primary" : "border-border"}`}
            >
              {isSelected && <View className="size-2.5 rounded-full bg-primary" />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

import { Pressable, Text, View } from "react-native";

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** 画面の中身を切り替える（新規登録・ログイン、予防薬・治療薬 など） */
export const SegmentedControl = <T extends string>(props: SegmentedControlProps<T>) => {
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="tablist"
      className="flex-row gap-1 rounded-2xl bg-surface-muted p-1"
    >
      {props.options.map((option) => {
        const isSelected = option.value === props.value;

        const handlePress = () => {
          props.onChange(option.value);
        };

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            className={`min-h-11 flex-1 items-center justify-center rounded-xl px-2 ${isSelected ? "bg-surface" : "active:opacity-60"}`}
            onPress={handlePress}
          >
            <Text
              className={`text-center font-rounded-bold text-sm ${isSelected ? "text-foreground" : "text-foreground-muted"}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

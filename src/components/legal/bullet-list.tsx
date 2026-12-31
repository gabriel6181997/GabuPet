import { Text, View } from "react-native";

type BulletListProps = {
  items: readonly string[];
  /** summary は「かんたんまとめ」の太い文字 */
  variant?: "body" | "summary";
};

const variants = {
  body: "font-rounded-medium leading-[23px]",
  summary: "font-rounded-bold leading-[21px]",
} as const;

export const BulletList = (props: BulletListProps) => {
  const textClassName = `text-[13px] text-foreground ${variants[props.variant ?? "body"]}`;

  return (
    <View className="gap-1.5">
      {props.items.map((item) => {
        return (
          <View key={item} className="flex-row gap-2">
            <Text accessible={false} className={textClassName}>
              •
            </Text>
            <Text className={`flex-1 ${textClassName}`}>{item}</Text>
          </View>
        );
      })}
    </View>
  );
};

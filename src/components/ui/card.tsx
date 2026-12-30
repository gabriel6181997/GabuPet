import { type PropsWithChildren } from "react";
import { Pressable, View } from "react-native";

type CardProps = PropsWithChildren<{
  /** 渡すと、カード全体が押せるようになる */
  onPress?: () => void;
  accessibilityLabel?: string;
  /** 並べ方など、置く場所ごとの調整 */
  className?: string;
}>;

const baseClassName = "gap-3 rounded-[20px] border border-border bg-surface p-4";

export const Card = (props: CardProps) => {
  const className = `${baseClassName} ${props.className ?? ""}`;

  if (props.onPress) {
    return (
      <Pressable
        accessibilityLabel={props.accessibilityLabel}
        accessibilityRole="button"
        className={`${className} active:bg-surface-muted`}
        onPress={props.onPress}
      >
        {props.children}
      </Pressable>
    );
  }

  return <View className={className}>{props.children}</View>;
};

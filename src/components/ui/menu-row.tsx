import { type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

const tones = {
  neutral: { container: "bg-surface-muted", icon: "accent-foreground-sub" },
  primary: { container: "bg-primary-soft", icon: "accent-accent" },
  bell: { container: "bg-weight-soft", icon: "accent-weight" },
  green: { container: "bg-vaccine-soft", icon: "accent-vaccine" },
  medicine: { container: "bg-medicine-soft", icon: "accent-medicine" },
  grooming: { container: "bg-grooming-soft", icon: "accent-grooming" },
} as const;

type MenuRowProps = {
  title: string;
  description?: string;
  icon?: IconName;
  tone?: keyof typeof tones;
  /** アイコンの代わりに置くもの（ログインのサービスのロゴなど） */
  leading?: ReactNode;
  /** 右端に置くもの（スイッチ、バージョンなど）。押せる行で渡さないときは、右向きの矢印になる */
  trailing?: ReactNode;
  onPress?: () => void;
};

/** MenuList の1行 */
export const MenuRow = (props: MenuRowProps) => {
  const tone = tones[props.tone ?? "neutral"];

  const content = (
    <>
      {props.leading}
      {props.icon && (
        <View className={`size-9 items-center justify-center rounded-xl ${tone.container}`}>
          <Icon name={props.icon} size={18} colorClassName={tone.icon} />
        </View>
      )}
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-bold text-[15px] text-foreground">{props.title}</Text>
        {props.description !== undefined && (
          <Text className="font-rounded-medium text-xs text-foreground-muted">{props.description}</Text>
        )}
      </View>
      {props.trailing ??
        (props.onPress && <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />)}
    </>
  );

  if (props.onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-3 py-3 active:opacity-60"
        onPress={props.onPress}
      >
        {content}
      </Pressable>
    );
  }

  return <View className="min-h-12 flex-row items-center gap-3 py-3">{content}</View>;
};

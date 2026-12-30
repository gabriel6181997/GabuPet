import { Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";

type MessageStateProps = {
  message: string;
  icon?: IconName;
  actionLabel?: string;
  onActionPress?: () => void;
};

/** 中身の代わりに出すお知らせ。0件・読み込みの失敗・ページなしで使う */
export const MessageState = (props: MessageStateProps) => {
  return (
    <View className="items-center gap-4 px-4 py-8">
      {props.icon && (
        <View className="size-14 items-center justify-center rounded-full bg-surface-muted">
          <Icon name={props.icon} size={26} colorClassName="accent-foreground-sub" />
        </View>
      )}
      <Text className="text-center font-rounded-bold text-[15px] text-foreground-sub">{props.message}</Text>
      {props.actionLabel !== undefined && props.onActionPress && (
        <Button
          className="self-center px-6"
          label={props.actionLabel}
          size="medium"
          variant="secondary"
          onPress={props.onActionPress}
        />
      )}
    </View>
  );
};

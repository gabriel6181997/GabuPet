import { Pressable, Text } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

type DeleteLinkProps = {
  label: string;
  /** 渡さないときはごみ箱 */
  icon?: IconName;
  /** 保存中など、押せないとき */
  isDisabled?: boolean;
  onPress: () => void;
};

/** 画面のいちばん下に置く「この記録を削除」「ログアウト」など。押したら、確認のダイアログを出す */
export const DeleteLink = (props: DeleteLinkProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: props.isDisabled }}
      className="min-h-11 flex-row items-center justify-center gap-1.5 self-center px-3 active:opacity-60 disabled:opacity-50"
      disabled={props.isDisabled}
      onPress={props.onPress}
    >
      <Icon name={props.icon ?? "trash"} size={18} colorClassName="accent-danger" />
      <Text className="font-rounded-bold text-sm text-danger">{props.label}</Text>
    </Pressable>
  );
};

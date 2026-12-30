import { Pressable, Text } from "react-native";

import { Icon } from "@/components/ui/icon";

type DeleteLinkProps = {
  label: string;
  onPress: () => void;
};

/** 画面のいちばん下に置く「この記録を削除」など。押したら、確認のダイアログを出す */
export const DeleteLink = (props: DeleteLinkProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-11 flex-row items-center justify-center gap-1.5 self-center px-3 active:opacity-60"
      onPress={props.onPress}
    >
      <Icon name="trash" size={18} colorClassName="accent-danger" />
      <Text className="font-rounded-bold text-sm text-danger">{props.label}</Text>
    </Pressable>
  );
};

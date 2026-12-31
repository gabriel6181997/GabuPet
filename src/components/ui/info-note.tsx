import { type PropsWithChildren } from "react";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

type InfoNoteProps = PropsWithChildren<{ icon: IconName }>;

/** アイコンのついた補足の帯。中には文か、太字を混ぜた Text を入れる */
export const InfoNote = (props: InfoNoteProps) => {
  return (
    <View className="flex-row items-start gap-2.5 rounded-[14px] bg-surface-muted px-3.5 py-3">
      <Icon name={props.icon} size={18} colorClassName="accent-foreground-sub" />
      <Text className="flex-1 font-rounded-medium text-xs leading-5 text-foreground-sub">{props.children}</Text>
    </View>
  );
};

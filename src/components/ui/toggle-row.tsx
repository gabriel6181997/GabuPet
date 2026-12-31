import { Text, View } from "react-native";

import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { ToggleSwitch } from "@/components/ui/toggle-switch";

type ToggleRowProps = {
  title: string;
  description?: string;
  /** 渡さないときはベル */
  icon?: IconName;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

/** 「予定日にお知らせ」のような、アイコンのついたオン・オフの行 */
export const ToggleRow = (props: ToggleRowProps) => {
  return (
    <Card className="flex-row items-center px-3.5 py-3.5">
      <View className="size-10 items-center justify-center rounded-xl bg-weight-soft">
        <Icon name={props.icon ?? "bell"} size={20} colorClassName="accent-weight" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-bold text-sm text-foreground">{props.title}</Text>
        {props.description !== undefined && (
          <Text className="font-rounded-medium text-xs text-foreground-muted">{props.description}</Text>
        )}
      </View>
      <ToggleSwitch accessibilityLabel={props.title} isOn={props.isOn} onChange={props.onChange} />
    </Card>
  );
};

import { Text, View } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";
import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { type RecordType } from "@/records/record-styles";

type RecordRowProps = {
  type: RecordType;
  icon?: IconName;
  title: string;
  description: string;
  /** 右側の「あと3日」など */
  trailing?: string;
  trailingClassName?: string;
  onPress: () => void;
};

/** 記録や予定の1行 */
export const RecordRow = (props: RecordRowProps) => {
  return (
    <Card className="flex-row items-center rounded-[18px] py-3.5 pr-3 pl-3.5" onPress={props.onPress}>
      <RecordIcon icon={props.icon} type={props.type} />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-bold text-[15px] text-foreground" numberOfLines={2}>
          {props.title}
        </Text>
        <Text className="font-rounded-medium text-xs text-foreground-muted" numberOfLines={2}>
          {props.description}
        </Text>
      </View>
      {props.trailing !== undefined && (
        <Text className={`font-rounded-bold text-[13px] ${props.trailingClassName ?? ""}`}>{props.trailing}</Text>
      )}
      <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
    </Card>
  );
};

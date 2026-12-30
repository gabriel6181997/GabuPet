import { Text } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";
import { Card } from "@/components/ui/card";
import { type RecordType } from "@/records/record-styles";

type AddRecordTileProps = {
  type: RecordType;
  title: string;
  description: string;
  onPress: () => void;
};

/** 「何を記録しますか？」の四角いボタン */
export const AddRecordTile = (props: AddRecordTileProps) => {
  // 幅の狭い端末でも、すき間を足して2列に収まる幅にする。余りは grow で埋める
  return (
    <Card className="w-[45%] grow gap-2" onPress={props.onPress}>
      <RecordIcon type={props.type} />
      <Text className="font-rounded-black text-base text-foreground">{props.title}</Text>
      <Text className="font-rounded-medium text-[11px] text-foreground-muted">{props.description}</Text>
    </Card>
  );
};

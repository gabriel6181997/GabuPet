import { Text } from "react-native";

import { Card } from "@/components/card";
import { RecordIcon } from "@/components/record-icon";
import { type RecordType } from "@/records/record-styles";

type AddRecordTileProps = {
  type: RecordType;
  title: string;
  description: string;
  onPress: () => void;
};

/** 「何を記録しますか？」の四角いボタン */
export const AddRecordTile = (props: AddRecordTileProps) => {
  return (
    <Card className="w-[48%] grow gap-2" onPress={props.onPress}>
      <RecordIcon type={props.type} />
      <Text className="font-rounded-black text-base text-foreground">{props.title}</Text>
      <Text className="font-rounded-medium text-[11px] text-foreground-muted">{props.description}</Text>
    </Card>
  );
};

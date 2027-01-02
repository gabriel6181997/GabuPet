import { type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";

type MedicineCardHeaderProps = {
  name: string;
  description: string;
  badge?: ReactNode;
  /** 編集を開く */
  onPress: () => void;
};

/** お薬のカードの上の部分。押すと編集を開く */
export const MedicineCardHeader = (props: MedicineCardHeaderProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      className="flex-row items-center gap-3 active:opacity-60"
      onPress={props.onPress}
    >
      <RecordIcon type="medicine" />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-[15px] text-foreground" numberOfLines={2}>
          {props.name}
        </Text>
        <Text className="font-rounded-medium text-xs text-foreground-muted" numberOfLines={2}>
          {props.description}
        </Text>
      </View>
      {props.badge}
    </Pressable>
  );
};

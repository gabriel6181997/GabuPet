import { View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";
import { recordStyles, type RecordType } from "@/records/record-styles";

type RecordIconProps = {
  type: RecordType;
  size?: "medium" | "large";
  /** 種類のアイコンの代わりに出すもの（爪切りの肉球など） */
  icon?: IconName;
};

/** 記録の種類を表す、角の丸い四角のアイコン */
export const RecordIcon = (props: RecordIconProps) => {
  const recordStyle = recordStyles[props.type];
  const isLarge = props.size === "large";

  return (
    <View
      className={`items-center justify-center rounded-[14px] ${isLarge ? "size-12" : "size-11"} ${recordStyle.background}`}
    >
      <Icon name={props.icon ?? recordStyle.icon} size={isLarge ? 24 : 22} colorClassName={recordStyle.accent} />
    </View>
  );
};

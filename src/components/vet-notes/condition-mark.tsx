import { View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { type ConditionLevel } from "@/records/types";
import { conditionStyles } from "@/records/vet-notes/condition-styles";

type ConditionMarkProps = {
  level: ConditionLevel;
  /** 横に同じ意味の文字があるときは渡さない */
  accessibilityLabel?: string;
};

/** 元気・食欲の ○△✕ */
export const ConditionMark = (props: ConditionMarkProps) => {
  const style = conditionStyles[props.level];

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessible={props.accessibilityLabel !== undefined}
      className={`size-6.5 items-center justify-center rounded-full ${style.background}`}
      role={props.accessibilityLabel === undefined ? undefined : "img"}
    >
      <Icon name={style.icon} size={16} colorClassName={style.accent} />
    </View>
  );
};

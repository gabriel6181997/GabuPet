import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { recordStyles, type RecordType } from "@/records/record-styles";

export type RecordStat = {
  label: string;
  value: string;
  /** 記録の種類の色で目立たせるか */
  isHighlighted?: boolean;
};

type RecordSummaryCardProps = {
  type: RecordType;
  title: string;
  /** 記録がまだないときは空 */
  stats: readonly RecordStat[];
  onPress: () => void;
};

/** 記録タブの、記録の種類ごとのまとめ */
export const RecordSummaryCard = (props: RecordSummaryCardProps) => {
  const { t } = useTranslation();

  return (
    <Card className="p-4.5" onPress={props.onPress}>
      <View className="flex-row items-center gap-3">
        <RecordIcon size="large" type={props.type} />
        <Text className="flex-1 font-rounded-black text-lg text-foreground">{props.title}</Text>
        <Icon name="chevronRight" size={22} colorClassName="accent-foreground-muted" />
      </View>
      {props.stats.length === 0 ? (
        <Text className="font-rounded-medium text-[13px] text-foreground-muted">{t("common.noRecords")}</Text>
      ) : (
        <View className="flex-row gap-2.5">
          {props.stats.map((stat) => {
            return (
              <View key={stat.label} className="flex-1 gap-1 rounded-[14px] bg-surface-muted px-3 py-2.5">
                <Text className="font-rounded-bold text-[11px] text-foreground-sub">{stat.label}</Text>
                <Text
                  className={`font-rounded-black text-[15px] ${stat.isHighlighted ? recordStyles[props.type].text : "text-foreground"}`}
                >
                  {stat.value}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
};

import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { type RecordKind } from "@/records/record-queries";
import { recordStyles, type RecordType } from "@/records/record-styles";
import { useRecordsStatus } from "@/records/use-records-status";

export type RecordStat = {
  label: string;
  value: string;
  /** 記録の種類の色で目立たせるか */
  isHighlighted?: boolean;
  /** 過ぎた予定か。種類の色より優先して、目立つ色にする */
  isOverdue?: boolean;
};

type RecordSummaryCardProps = {
  type: RecordType;
  title: string;
  /** このカードにまとめる記録。読めていないときは「記録なし」と出さない */
  kinds: readonly RecordKind[];
  /** 記録がまだないときは空 */
  stats: readonly RecordStat[];
  onPress: () => void;
};

/** 記録タブの、記録の種類ごとのまとめ */
export const RecordSummaryCard = (props: RecordSummaryCardProps) => {
  const { t } = useTranslation();
  const { status } = useRecordsStatus(props.kinds);

  const getMessage = () => {
    if (status === "ready") {
      return t("common.noRecords");
    }

    // もう一度読むボタンは、押して開いた先の画面に出る
    return status === "offline" ? t("error.offline") : t("error.load");
  };

  const getValueClassName = (stat: RecordStat) => {
    if (stat.isOverdue) {
      return "text-primary";
    }

    return stat.isHighlighted ? recordStyles[props.type].text : "text-foreground";
  };

  const renderStats = () => {
    if (status === "loading") {
      return <ActivityIndicator className="self-start" colorClassName="accent-foreground-muted" />;
    }

    if (status !== "ready" || props.stats.length === 0) {
      return <Text className="font-rounded-medium text-[13px] text-foreground-muted">{getMessage()}</Text>;
    }

    return (
      <View className="flex-row gap-2.5">
        {props.stats.map((stat) => {
          return (
            <View key={stat.label} className="flex-1 gap-1 rounded-[14px] bg-surface-muted px-3 py-2.5">
              <Text className="font-rounded-bold text-[11px] text-foreground-sub">{stat.label}</Text>
              <Text className={`font-rounded-black text-[15px] ${getValueClassName(stat)}`}>{stat.value}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Card className="p-4.5" onPress={props.onPress}>
      <View className="flex-row items-center gap-3">
        <RecordIcon size="large" type={props.type} />
        <Text className="flex-1 font-rounded-black text-lg text-foreground">{props.title}</Text>
        <Icon name="chevronRight" size={22} colorClassName="accent-foreground-muted" />
      </View>
      {renderStats()}
    </Card>
  );
};

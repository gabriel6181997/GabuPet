import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { RecordIcon } from "@/components/records/record-icon";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useFormatters } from "@/i18n/use-formatters";
import { type VaccineRecord } from "@/records/models";
import { useRecordLabels } from "@/records/use-record-labels";

type VaccineRowProps = { record: VaccineRecord; onPress: () => void };

/** 一覧の1件。年は見出しに出すので、日付には入れない */
export const VaccineRow = (props: VaccineRowProps) => {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const { getVaccineLabel } = useRecordLabels();
  const record = props.record;
  const date = formatShortDate(record.administeredOn);

  return (
    <Card className="flex-row items-center rounded-[18px] py-3.5 pr-3 pl-3.5" onPress={props.onPress}>
      <RecordIcon type="vaccine" />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-bold text-[15px] text-foreground">{getVaccineLabel(record.vaccineType)}</Text>
        <Text className="font-rounded-medium text-xs text-foreground-muted" numberOfLines={2}>
          {record.clinicName === null ? date : [date, record.clinicName].join(t("common.separator"))}
        </Text>
      </View>
      {record.certificatePath !== null && (
        <View className="flex-row items-center gap-1">
          <Icon name="document" size={16} colorClassName="accent-foreground-muted" />
          <Text className="font-rounded-bold text-[13px] text-foreground-muted">{t("vaccine.certificate")}</Text>
        </View>
      )}
      <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
    </Card>
  );
};

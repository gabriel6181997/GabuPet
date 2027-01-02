import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { getVaccineReminderDate } from "@/notifications/reminder-dates";
import { useNotificationSettings } from "@/notifications/use-notification-settings";
import { type VaccineRecord } from "@/records/models";
import { useRecordLabels } from "@/records/use-record-labels";
import { type DateString } from "@/utils/date";

type NextVaccineCardProps = { record: VaccineRecord; nextDueOn: DateString };

/** 一覧の上に出す「次の予定」 */
export const NextVaccineCard = (props: NextVaccineCardProps) => {
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  const { getDueLabel, getVaccineLabel, isOverdue } = useRecordLabels();
  const { settings } = useNotificationSettings();
  const today = useToday();
  const date = formatDate(props.nextDueOn);
  const isReminderOn = props.record.isReminderEnabled && settings.enabled.vaccines;
  // お知らせの日を過ぎたあとも「1週間前にお知らせ」と出すと、これから届くように見えてしまう
  const isReminderAhead = isReminderOn && getVaccineReminderDate(props.nextDueOn) >= today;

  return (
    <View className="flex-row items-center gap-3 rounded-[20px] bg-vaccine-soft p-4">
      <View className="size-11 items-center justify-center rounded-[14px] bg-surface">
        <Icon name={isReminderOn ? "bell" : "bellOff"} size={22} colorClassName="accent-vaccine" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-bold text-xs text-vaccine">{t("home.nextDue")}</Text>
        <Text className="font-rounded-black text-base text-foreground">
          {getVaccineLabel(props.record.vaccineType)}
        </Text>
        <Text className="font-rounded-medium text-xs text-foreground-sub">
          {isReminderAhead ? t("vaccine.dueWithReminder", { date, reminder: t("vaccine.oneWeekBefore") }) : date}
        </Text>
      </View>
      <View className="rounded-full bg-surface px-2.5 py-1">
        <Text
          className={`font-rounded-bold text-[11px] ${isOverdue(props.nextDueOn) ? "text-primary" : "text-vaccine"}`}
        >
          {getDueLabel(props.nextDueOn)}
        </Text>
      </View>
    </View>
  );
};

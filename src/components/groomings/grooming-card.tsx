import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { DueBadge } from "@/components/records/due-badge";
import { LastNextTiles } from "@/components/records/last-next-tiles";
import { RecordIcon } from "@/components/records/record-icon";
import { TodayButton } from "@/components/records/today-button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { type GroomingRecord } from "@/records/models";
import { groomingIcons } from "@/records/record-styles";
import { type GroomingKind } from "@/records/types";
import { useInlineSave } from "@/records/use-inline-save";
import { useRecordLabels } from "@/records/use-record-labels";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type GroomingCardProps = {
  kind: GroomingKind;
  /** その項目のいちばん新しい記録。まだないときは null */
  latest: GroomingRecord | null;
  onAddPress: () => void;
  onLastPress: () => void;
  onTodayPress: () => Promise<SaveErrorKey | DeleteErrorKey | null>;
};

/** お手入れの項目ごとのカード */
export const GroomingCard = (props: GroomingCardProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const { formatRecentDate } = useFormatters();
  const { getDueLabel, getGroomingLabel } = useRecordLabels();
  const latest = props.latest;
  const { isSaving, errorKey, save } = useInlineSave(latest?.id);
  const nextDueOn = latest?.nextDueOn ?? null;
  const isDoneToday = latest?.doneOn === today;

  const handleTodayPress = () => {
    void save(props.onTodayPress);
  };

  const renderHint = (text: string) => {
    return <Text className="-mt-1 text-center font-rounded-medium text-[11px] text-foreground-muted">{text}</Text>;
  };

  return (
    <Card>
      <Pressable
        accessibilityHint={t("grooming.logTitle")}
        accessibilityRole="button"
        className="flex-row items-center gap-3 active:opacity-60"
        onPress={props.onAddPress}
      >
        <RecordIcon icon={groomingIcons[props.kind]} type="grooming" />
        <Text className="flex-1 font-rounded-black text-base text-foreground">{getGroomingLabel(props.kind)}</Text>
        {nextDueOn !== null && (
          <DueBadge label={getDueLabel(nextDueOn)} tone={nextDueOn <= today ? "urgent" : "grooming"} />
        )}
        <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
      </Pressable>
      {latest === null ? (
        <>
          <View className="rounded-[14px] bg-background p-3">
            <Text className="text-center font-rounded-bold text-[13px] text-foreground-sub">
              {t("grooming.noRecords")}
            </Text>
          </View>
          <Pressable
            accessibilityLabel={`${getGroomingLabel(props.kind)} ${t("grooming.addRecord")}`}
            accessibilityRole="button"
            className="min-h-11 flex-row items-center justify-center gap-1.5 rounded-[14px] bg-grooming px-3 active:opacity-80"
            onPress={props.onAddPress}
          >
            <Icon name="plus" size={18} colorClassName="accent-white" />
            <Text className="font-rounded-bold text-sm text-white">{t("grooming.addRecord")}</Text>
          </Pressable>
          {renderHint(t("grooming.firstRecordHint"))}
        </>
      ) : (
        <>
          <LastNextTiles
            last={isDoneToday ? t("common.today") : formatRecentDate(latest.doneOn, today)}
            next={nextDueOn === null ? t("grooming.nextNotSet") : formatRecentDate(nextDueOn, today)}
            onLastPress={props.onLastPress}
          />
          <TodayButton
            isDone={isDoneToday}
            isLoading={isSaving}
            label={isDoneToday ? t("grooming.doneTodayDone") : t("grooming.doneToday")}
            tone="grooming"
            onPress={handleTodayPress}
          />
          {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
          {isDoneToday && renderHint(t("grooming.undoHint"))}
          {nextDueOn === null && renderHint(t("grooming.noReminderHint"))}
        </>
      )}
    </Card>
  );
};

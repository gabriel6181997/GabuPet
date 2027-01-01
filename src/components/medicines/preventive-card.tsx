import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { MedicineCardHeader } from "@/components/medicines/medicine-card-header";
import { DueBadge } from "@/components/records/due-badge";
import { LastNextTiles } from "@/components/records/last-next-tiles";
import { TodayButton } from "@/components/records/today-button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { getPreventiveStatus } from "@/records/medicines/preventive-schedule";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type Preventive } from "@/records/models";
import { useInlineSave } from "@/records/use-inline-save";
import { useRecordLabels } from "@/records/use-record-labels";
import { type SaveErrorKey } from "@/supabase/request-error";

type PreventiveCardProps = {
  preventive: Preventive;
  onPress: () => void;
  onTodayPress: () => Promise<SaveErrorKey | null>;
};

/** 予防薬のカード（14・14b） */
export const PreventiveCard = (props: PreventiveCardProps) => {
  const { t } = useTranslation();
  const today = useToday();
  const { formatMonth, formatRecentDate } = useFormatters();
  const { getDueLabel, isDueSoon } = useRecordLabels();
  const { getPreventiveDescription } = useMedicineLabels();
  const { season } = props.preventive;
  const { lastGivenOn, nextDueOn, isGivenToday, isUndoable, isOffSeason, isMissedBeforeBreak } = getPreventiveStatus(
    props.preventive,
    today,
  );
  const { isSaving, errorKey, save } = useInlineSave(lastGivenOn);
  const isUrgent = !isOffSeason && isDueSoon(nextDueOn);

  const handleTodayPress = () => {
    void save(props.onTodayPress);
  };

  return (
    <Card>
      <MedicineCardHeader
        badge={
          <DueBadge
            label={isOffSeason ? t("medicine.offSeason") : getDueLabel(nextDueOn)}
            tone={isUrgent ? "urgent" : "medicine"}
          />
        }
        description={getPreventiveDescription(props.preventive)}
        name={props.preventive.name}
        onPress={props.onPress}
      />
      <LastNextTiles
        last={isGivenToday ? t("common.today") : formatRecentDate(lastGivenOn, today)}
        next={formatRecentDate(nextDueOn, today)}
      />
      {isOffSeason && season && !isGivenToday && (
        <View className="flex-row items-center justify-center gap-1.5 rounded-[14px] bg-surface-muted px-3 py-3">
          <Icon name="info" size={16} colorClassName="accent-foreground-sub" />
          <Text className="shrink font-rounded-bold text-[13px] text-foreground-sub">
            {t("medicine.offSeasonNote", { month: formatMonth(season.startMonth) })}
          </Text>
        </View>
      )}
      {/* お休み中でも、押し間違いを取り消すときと、お休みの前につけ忘れた分をつけるときは、ボタンを出す */}
      {(!isOffSeason || isGivenToday || isMissedBeforeBreak) && (
        <TodayButton
          isDisabled={isGivenToday && !isUndoable}
          isDone={isGivenToday}
          isLoading={isSaving}
          label={isGivenToday ? t("medicine.givenTodayDone") : t("medicine.givenToday")}
          tone="medicine"
          onPress={handleTodayPress}
        />
      )}
      {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
      {isUndoable && (
        <Text className="-mt-1 text-center font-rounded-medium text-[11px] text-foreground-muted">
          {t("medicine.undoHint")}
        </Text>
      )}
    </Card>
  );
};

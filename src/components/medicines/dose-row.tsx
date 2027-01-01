import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { useFormatters } from "@/i18n/use-formatters";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type TreatmentDose, type TreatmentSchedule } from "@/records/models";

type DoseRowProps = {
  schedule: TreatmentSchedule;
  /** 今日の分をあげた記録。まだのときは undefined */
  dose: TreatmentDose | undefined;
  /** この行を保存しているところか */
  isLoading: boolean;
  /** 同じお薬のほかの行を保存している間も、押せないようにする */
  isDisabled: boolean;
  onPress: () => void;
};

/** 治療薬の「今日の予定」の1行。ボタンを押すとあげた時刻が残り、もう一度押すと取り消せる */
export const DoseRow = (props: DoseRowProps) => {
  const { t } = useTranslation();
  const { formatTime } = useFormatters();
  const { getSlotLabel } = useMedicineLabels();
  const isGiven = props.dose !== undefined;
  const slotLabel = getSlotLabel(props.schedule.slot);
  const buttonLabel = props.dose
    ? t("medicine.givenAt", { time: formatTime(props.dose.givenTime) })
    : t("medicine.given");

  return (
    <View
      className={`flex-row items-center gap-2.5 rounded-[14px] py-2 pr-3 pl-3.5 ${isGiven ? "bg-vaccine-soft" : "bg-surface-muted"}`}
    >
      <Icon name="clock" size={18} colorClassName={isGiven ? "accent-vaccine" : "accent-foreground-sub"} />
      <Text className={`flex-1 font-rounded-bold text-sm ${isGiven ? "text-vaccine" : "text-foreground"}`}>
        {t("medicine.slotTime", { slot: slotLabel, time: formatTime(props.schedule.time) })}
      </Text>
      <Pressable
        accessibilityLabel={`${slotLabel} ${buttonLabel}`}
        accessibilityRole="button"
        accessibilityState={{ selected: isGiven, disabled: props.isDisabled, busy: props.isLoading }}
        className={`min-h-10 flex-row items-center justify-center gap-1 rounded-full border-[1.5px] px-3.5 active:opacity-70 disabled:opacity-60 ${isGiven ? "border-vaccine bg-surface" : "border-medicine bg-medicine"}`}
        disabled={props.isDisabled}
        hitSlop={4}
        onPress={props.onPress}
      >
        {props.isLoading ? (
          <ActivityIndicator colorClassName={isGiven ? "accent-vaccine" : "accent-white"} size="small" />
        ) : (
          <Icon name="check" size={14} colorClassName={isGiven ? "accent-vaccine" : "accent-white"} />
        )}
        <Text className={`font-rounded-bold text-xs ${isGiven ? "text-vaccine" : "text-white"}`}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
};

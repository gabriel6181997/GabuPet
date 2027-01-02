import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { type DateString, getDaysBetween } from "@/utils/date";

import { type GroomingKind, type TreatmentSlot, type VaccineType } from "./types";

const slotKeys = {
  morning: "medicine.namedMorning",
  noon: "medicine.namedNoon",
  evening: "medicine.namedEvening",
  bedtime: "medicine.namedBedtime",
} as const satisfies Record<TreatmentSlot, string>;

const intervalKeys = {
  1: "medicine.onceMonthly",
  3: "medicine.every3Months",
  12: "medicine.yearly",
} as const;

const groomingKeys = {
  nail: "grooming.nailTrim",
  ear: "grooming.earCleaning",
  teeth: "grooming.teethBrushing",
} as const satisfies Record<GroomingKind, string>;

// 予定日までこの日数以内になったら、色を変えて目立たせる
const SOON_DAYS = 3;

/** 記録の値を、画面に出す文にする */
export const useRecordLabels = () => {
  const { t } = useTranslation();
  const { formatTime } = useFormatters();
  const today = useToday();

  /** 今日／あと3日／62日過ぎ */
  const getDueLabel = (dueOn: DateString) => {
    const days = getDaysBetween(today, dueOn);

    if (days < 0) {
      return t("common.daysOverdue", { count: -days });
    }

    return days === 0 ? t("common.dueToday") : t("common.inDays", { count: days });
  };

  return {
    getVaccineLabel: (vaccineType: VaccineType) => {
      if (vaccineType === "rabies") {
        return t("vaccine.rabies");
      }

      return t("vaccine.combinationNVaccine", { count: Number(vaccineType.replace("combo_", "")) });
    },
    getGroomingLabel: (kind: GroomingKind) => {
      return t(groomingKeys[kind]);
    },
    getIntervalLabel: (intervalMonths: keyof typeof intervalKeys) => {
      return t(intervalKeys[intervalMonths]);
    },
    /** 抗生物質（朝） */
    getNameWithSlot: (name: string, slot: TreatmentSlot) => {
      return t(slotKeys[slot], { name });
    },
    getDueLabel,
    /** 今日 8:00。今日でなければ時刻をつけない */
    getDueTimeLabel: (dueOn: DateString, time: string) => {
      return dueOn === today ? t("common.todayAt", { time: formatTime(time) }) : getDueLabel(dueOn);
    },
    /** 爪切り（今日）／歯みがき（あと1日）。過ぎた予定は「5日過ぎ」が途中で折り返さないように、名前の下の行に出す */
    getNameWithDue: (name: string, dueOn: DateString) => {
      const days = getDaysBetween(today, dueOn);

      if (days < 0) {
        return t("records.overdueNamed", { name, count: -days });
      }

      return days === 0 ? t("records.dueTodayNamed", { name }) : t("records.dueInDaysNamed", { name, count: days });
    },
    /** 過ぎた予定は、どの種類の記録でも目立つ色にする */
    isOverdue: (dueOn: DateString) => {
      return dueOn < today;
    },
    isDueSoon: (dueOn: DateString) => {
      return getDaysBetween(today, dueOn) <= SOON_DAYS;
    },
    getDaysLeft: (endOn: DateString) => {
      return getDaysBetween(today, endOn);
    },
  };
};

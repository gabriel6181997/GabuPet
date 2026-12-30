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

/** 記録の値を、画面に出す文にする */
export const useRecordLabels = () => {
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  const today = useToday();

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
    /** 今日／あと3日。過ぎた予定は日付を出す */
    getDueLabel: (dueOn: DateString) => {
      const days = getDaysBetween(today, dueOn);

      if (days < 0) {
        return formatDate(dueOn);
      }

      return days === 0 ? t("common.dueToday") : t("common.inDays", { count: days });
    },
    /** 爪切り（今日）／歯みがき（あと1日） */
    getNameWithDue: (name: string, dueOn: DateString) => {
      const days = getDaysBetween(today, dueOn);

      if (days < 0) {
        return name;
      }

      return days === 0 ? t("records.dueTodayNamed", { name }) : t("records.dueInDaysNamed", { name, count: days });
    },
    getDaysLeft: (endOn: DateString) => {
      return getDaysBetween(today, endOn);
    },
  };
};

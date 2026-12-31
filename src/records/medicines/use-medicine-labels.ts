import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";

import { type IntervalMonths, type Preventive, type PreventiveCategory, type Treatment } from "../models";
import { type TreatmentSlot } from "../types";
import { useRecordLabels } from "../use-record-labels";

const slotKeys = {
  morning: "medicine.morning",
  noon: "medicine.noon",
  evening: "medicine.evening",
  bedtime: "medicine.bedtime",
} as const satisfies Record<TreatmentSlot, string>;

const slotTimeKeys = {
  morning: "medicine.morningTime",
  noon: "medicine.noonTime",
  evening: "medicine.eveningTime",
  bedtime: "medicine.bedtimeTime",
} as const satisfies Record<TreatmentSlot, string>;

const categoryKeys = {
  heartworm: "medicine.heartworm",
  ["flea_tick"]: "medicine.fleasTicks",
  deworming: "medicine.deworming",
  other: "common.other",
} as const satisfies Record<PreventiveCategory, string>;

/** 一覧の短い表し方（毎月1回）ではなく、選択チップに出す文字 */
const intervalKeys = {
  1: "medicine.monthly",
  3: "medicine.every3Months",
  12: "medicine.yearly",
} as const satisfies Record<IntervalMonths, string>;

/** お薬の画面に出す文を作る */
export const useMedicineLabels = () => {
  const { t } = useTranslation();
  const { formatMonth, formatRecentDate } = useFormatters();
  const { getIntervalLabel } = useRecordLabels();
  const today = useToday();

  const getSlotLabel = (slot: TreatmentSlot) => {
    return t(slotKeys[slot]);
  };

  return {
    getSlotLabel,
    /** 朝の時間 */
    getSlotTimeLabel: (slot: TreatmentSlot) => {
      return t(slotTimeKeys[slot]);
    },
    getCategoryLabel: (category: PreventiveCategory) => {
      return t(categoryKeys[category]);
    },
    getIntervalOptionLabel: (intervalMonths: IntervalMonths) => {
      return t(intervalKeys[intervalMonths]);
    },
    /** 毎月1回・6月〜11月 */
    getPreventiveDescription: (preventive: Preventive) => {
      const interval = getIntervalLabel(preventive.intervalMonths);

      return preventive.season
        ? t("medicine.seasonRange", {
            interval,
            from: formatMonth(preventive.season.startMonth),
            to: formatMonth(preventive.season.endMonth),
          })
        : interval;
    },
    /** 1回1錠・朝と夜・12月20日〜12月30日 */
    getTreatmentDescription: (treatment: Treatment) => {
      const from = formatRecentDate(treatment.startOn, today);

      return [
        t("medicine.perDose", { dose: treatment.dose }),
        treatment.schedules
          .map((schedule) => {
            return getSlotLabel(schedule.slot);
          })
          .join(t("medicine.slotJoiner")),
        treatment.endOn === null
          ? t("medicine.startingFrom", { date: from })
          : t("common.dateRange", { from, to: formatRecentDate(treatment.endOn, today) }),
      ].join(t("common.separator"));
    },
  };
};

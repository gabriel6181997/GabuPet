import { useTranslation } from "react-i18next";

import { type ConditionLevel, type DayPeriod } from "../types";

const levelKeys = {
  good: "vetNote.condition.normal",
  fair: "vetNote.condition.aBitLow",
  poor: "vetNote.condition.veryLow",
} as const satisfies Record<ConditionLevel, string>;

/** 体調の記録の値を、画面に出す文にする */
export const useConditionLabels = () => {
  const { t } = useTranslation();

  return {
    /** いつもどおり */
    getLevelLabel: (level: ConditionLevel) => {
      return t(levelKeys[level]);
    },
    getPeriodLabel: (period: DayPeriod) => {
      return period === "am" ? t("common.am") : t("common.pm");
    },
  };
};

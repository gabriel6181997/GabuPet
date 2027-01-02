import { useTranslation } from "react-i18next";

import { type RecordStat } from "@/components/records/record-summary-card";
import { useFormatters } from "@/i18n/use-formatters";

import { type RecordsSummary } from "./types";
import { useRecordLabels } from "./use-record-labels";

/** 記録タブのカードに出す「前回」「次回」などを、種類ごとに作る */
export const useRecordStats = (summary: RecordsSummary) => {
  const { t } = useTranslation();
  const { formatDate, formatShortDate, formatNumber, formatDiff } = useFormatters();
  const { getDueLabel, getGroomingLabel, getNameWithDue, getDaysLeft, isOverdue } = useRecordLabels();

  const getVaccineStats = (): RecordStat[] => {
    if (!summary.vaccine) {
      return [];
    }

    const { lastOn, nextDueOn } = summary.vaccine;

    return [
      { label: t("common.last"), value: formatDate(lastOn) },
      ...(nextDueOn
        ? [
            {
              label: t("common.next_due"),
              value: getDueLabel(nextDueOn),
              isHighlighted: true,
              isOverdue: isOverdue(nextDueOn),
            },
          ]
        : []),
    ];
  };

  const getMedicineStats = (): RecordStat[] => {
    if (!summary.medicine) {
      return [];
    }

    const { preventiveCount, treatmentCount, treatmentEndOn } = summary.medicine;
    const daysLeft = treatmentEndOn ? getDaysLeft(treatmentEndOn) : null;

    return [
      { label: t("medicine.preventive"), value: t("common.itemCount", { count: preventiveCount }) },
      {
        label: t("medicine.treatment"),
        value:
          daysLeft !== null && daysLeft > 0
            ? t("records.treatmentDaysLeft", { items: treatmentCount, count: daysLeft })
            : t("common.itemCount", { count: treatmentCount }),
        isHighlighted: treatmentCount > 0,
      },
    ];
  };

  const getWeightStats = (): RecordStat[] => {
    if (!summary.weight) {
      return [];
    }

    const { latestKg, diffKg } = summary.weight;

    return [
      { label: t("common.latest"), value: t("common.kg", { value: formatNumber(latestKg) }) },
      ...(diffKg === null
        ? []
        : [
            {
              label: t("weight.change"),
              value: t("common.kgDiff", { diff: formatDiff(diffKg) }),
              isHighlighted: true,
            },
          ]),
    ];
  };

  const getGroomingStats = (): RecordStat[] => {
    if (!summary.grooming) {
      return [];
    }

    const { last } = summary.grooming;
    const [next, afterThat] = summary.grooming.next;

    if (!next) {
      return [
        {
          label: t("common.last"),
          value: t("records.dueOnNamed", { name: getGroomingLabel(last.kind), date: formatShortDate(last.doneOn) }),
        },
      ];
    }

    return [
      {
        label: t("home.nextDue"),
        value: getNameWithDue(getGroomingLabel(next.kind), next.dueOn),
        isHighlighted: true,
        isOverdue: isOverdue(next.dueOn),
      },
      ...(afterThat
        ? [
            {
              label: t("common.afterThat"),
              value: getNameWithDue(getGroomingLabel(afterThat.kind), afterThat.dueOn),
              isOverdue: isOverdue(afterThat.dueOn),
            },
          ]
        : []),
    ];
  };

  return {
    vaccine: getVaccineStats(),
    medicine: getMedicineStats(),
    weight: getWeightStats(),
    grooming: getGroomingStats(),
  };
};

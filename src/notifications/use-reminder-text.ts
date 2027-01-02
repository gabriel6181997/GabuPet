import { useTranslation } from "react-i18next";

import { useFormatters } from "@/i18n/use-formatters";
import { useRecordLabels } from "@/records/use-record-labels";

import { type Reminder } from "./reminder-plan";

/** 通知に出す文を作る。予約したときの言語で届くので、言語を変えたら予約し直す */
export const useReminderText = () => {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const { getGroomingLabel, getNameWithSlot, getVaccineLabel } = useRecordLabels();

  return (reminder: Reminder) => {
    switch (reminder.type) {
      case "vaccines":
        return t("reminder.vaccine", {
          name: getVaccineLabel(reminder.vaccineType),
          date: formatShortDate(reminder.dueOn),
        });
      case "preventives":
        return t("reminder.preventive", { name: reminder.name });
      case "grooming":
        return t("reminder.grooming", { name: getGroomingLabel(reminder.kind) });
      case "vetVisit":
        return t("reminder.vetVisit");
      case "treatments": {
        const text = t("reminder.treatment", { name: getNameWithSlot(reminder.name, reminder.slot) });

        return reminder.isLastScheduled ? `${text}\n${t("reminder.openApp")}` : text;
      }
    }
  };
};

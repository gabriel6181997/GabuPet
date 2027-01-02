import { addDays, type DateString } from "@/utils/date";

/** ワクチンは、予定日の1週間前に知らせる */
export const getVaccineReminderDate = (nextDueOn: DateString) => {
  return addDays(nextDueOn, -7);
};

/** 次回の通院は、前の日に知らせる */
export const getVetVisitReminderDate = (nextVisitOn: DateString) => {
  return addDays(nextVisitOn, -1);
};

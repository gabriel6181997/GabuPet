import { addDays, type DateString } from "@/utils/date";

import { type Treatment, type TreatmentSchedule } from "../models";
import { type TreatmentSlot } from "../types";

/** 1日の中での順番 */
export const treatmentSlots = ["morning", "noon", "evening", "bedtime"] as const satisfies readonly TreatmentSlot[];

/** 終了日を過ぎたか。終了日の当日は、まだあげる日 */
export const isTreatmentCompleted = (treatment: Treatment, today: DateString) => {
  return treatment.endOn !== null && treatment.endOn < today;
};

export const findDose = (treatment: Treatment, slot: TreatmentSlot, scheduledOn: DateString) => {
  return treatment.doses.find((dose) => {
    return dose.slot === slot && dose.scheduledOn === scheduledOn;
  });
};

/** 次にあげる分。今日の分が全部終わっていれば、明日の最初の分になる */
export const getNextDose = (
  treatment: Treatment,
  today: DateString,
): { schedule: TreatmentSchedule; dueOn: DateString } | null => {
  if (isTreatmentCompleted(treatment, today)) {
    return null;
  }

  if (treatment.startOn > today) {
    return { schedule: treatment.schedules[0], dueOn: treatment.startOn };
  }

  const remaining = treatment.schedules.find((schedule) => {
    return findDose(treatment, schedule.slot, today) === undefined;
  });

  if (remaining) {
    return { schedule: remaining, dueOn: today };
  }

  const tomorrow = addDays(today, 1);

  return treatment.endOn !== null && treatment.endOn < tomorrow
    ? null
    : { schedule: treatment.schedules[0], dueOn: tomorrow };
};

/** その分をあげた印をつける。もうついているときは外す */
export const toggleDose = (
  treatment: Treatment,
  slot: TreatmentSlot,
  scheduledOn: DateString,
  givenTime: string,
): Treatment => {
  const dose = findDose(treatment, slot, scheduledOn);

  return {
    ...treatment,
    doses: dose
      ? treatment.doses.filter((other) => {
          return other !== dose;
        })
      : [...treatment.doses, { slot, scheduledOn, givenTime }],
  };
};

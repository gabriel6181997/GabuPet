import { type Treatment } from "../models";
import { findDose } from "./treatment-schedule";

/**
 * 直す前と比べて、変わった時間と、つけ外しした「あげた」の印。
 * 変わった所だけを保存し、ほかの端末でつけた印を消さないため。previous が null なら、すべて新しいものとして扱う
 */
export const getTreatmentChanges = (next: Treatment, previous: Treatment | null) => {
  const previousSchedules = previous?.schedules ?? [];

  return {
    changedSchedules: next.schedules.filter((schedule) => {
      return !previousSchedules.some((other) => {
        return other.slot === schedule.slot && other.time === schedule.time;
      });
    }),
    removedSchedules: previousSchedules.filter((schedule) => {
      return !next.schedules.some((other) => {
        return other.slot === schedule.slot;
      });
    }),
    addedDoses: next.doses.filter((dose) => {
      return !previous || !findDose(previous, dose.slot, dose.scheduledOn);
    }),
    removedDoses: (previous?.doses ?? []).filter((dose) => {
      return !findDose(next, dose.slot, dose.scheduledOn);
    }),
  };
};

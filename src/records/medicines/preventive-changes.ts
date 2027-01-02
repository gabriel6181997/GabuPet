import { type Preventive } from "../models";

/** 直す前と比べて、増えた「あげた日」と、なくなった「あげた日」。変わった所だけを保存するため */
export const getPreventiveChanges = (next: Preventive, previous: Preventive | null) => {
  const previousDates = previous?.givenDates ?? [];

  return {
    addedDates: next.givenDates.filter((date) => {
      return !previousDates.includes(date);
    }),
    removedDates: previousDates.filter((date) => {
      return !next.givenDates.includes(date);
    }),
  };
};

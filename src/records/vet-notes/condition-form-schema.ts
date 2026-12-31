import { z } from "zod";

import { type DateString } from "@/utils/date";
import { optionalText, requiredPastDate, requiredSelect } from "@/utils/form-schema";

import { type ConditionLog } from "../models";
import { type ConditionLevel, type DayPeriod } from "../types";

export const conditionLevels = ["good", "fair", "poor"] as const satisfies readonly ConditionLevel[];

export const conditionFormSchema = z.object({
  loggedOn: requiredPastDate(),
  period: requiredSelect<DayPeriod>(),
  energy: requiredSelect<ConditionLevel>(),
  appetite: requiredSelect<ConditionLevel>(),
  notes: optionalText(),
});

export type ConditionFormInput = z.input<typeof conditionFormSchema>;
export type ConditionFormValues = z.output<typeof conditionFormSchema>;

/** 日付と時間帯は、今に合わせておく。元気と食欲は、見て選んでもらうために空けておく */
export const createConditionForm = (today: DateString, now: Date): ConditionFormInput => {
  return { loggedOn: today, period: now.getHours() < 12 ? "am" : "pm", energy: null, appetite: null, notes: "" };
};

export const toConditionForm = (condition: ConditionLog): ConditionFormInput => {
  return {
    loggedOn: condition.loggedOn,
    period: condition.period,
    energy: condition.energy,
    appetite: condition.appetite,
    notes: condition.notes ?? "",
  };
};

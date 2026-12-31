import { z } from "zod";

import { type DateString } from "@/utils/date";
import { requiredPastDate, requiredText } from "@/utils/form-schema";

import { type IntervalMonths, type Preventive, type PreventiveCategory } from "../models";

/** 選択チップの値は文字なので、保存するときに数字へ直す */
const intervals = { "1": 1, "3": 3, "12": 12 } as const satisfies Record<string, IntervalMonths>;

export type IntervalOption = keyof typeof intervals;

/** 始めと終わりの月が両方あるときだけ、あげる時期にする */
export const toSeason = (startMonth: number | null, endMonth: number | null): Preventive["season"] => {
  return startMonth === null || endMonth === null ? null : { startMonth, endMonth };
};

export const toIntervalMonths = (interval: IntervalOption): IntervalMonths => {
  return intervals[interval];
};

export const preventiveFormSchema = z
  .object({
    category: z.custom<PreventiveCategory>(),
    name: requiredText(),
    givenOn: requiredPastDate(),
    interval: z.custom<IntervalOption>(),
    seasonStartMonth: z.custom<number | null>(),
    seasonEndMonth: z.custom<number | null>(),
    isReminderEnabled: z.boolean(),
  })
  .refine(
    (values) => {
      return (values.seasonStartMonth === null) === (values.seasonEndMonth === null);
    },
    {
      path: ["seasonEndMonth"],
      message: "validation.season",
      // ほかの欄にエラーがあっても、一緒に確かめる
      when: () => {
        return true;
      },
    },
  );

export type PreventiveFormInput = z.input<typeof preventiveFormSchema>;
export type PreventiveFormValues = z.output<typeof preventiveFormSchema>;

export const createPreventiveForm = (today: DateString): PreventiveFormInput => {
  return {
    category: "heartworm",
    name: "",
    givenOn: today,
    interval: "1",
    seasonStartMonth: null,
    seasonEndMonth: null,
    isReminderEnabled: true,
  };
};

export const toPreventiveForm = (preventive: Preventive): PreventiveFormInput => {
  return {
    category: preventive.category,
    name: preventive.name,
    givenOn: preventive.givenDates[preventive.givenDates.length - 1],
    interval: `${preventive.intervalMonths}`,
    seasonStartMonth: preventive.season?.startMonth ?? null,
    seasonEndMonth: preventive.season?.endMonth ?? null,
    isReminderEnabled: preventive.isReminderEnabled,
  };
};

/** olderDates は、フォームで直せない古い「あげた日」。追加のときは空 */
export const toPreventive = (
  base: Pick<Preventive, "id" | "petId">,
  olderDates: readonly DateString[],
  values: PreventiveFormValues,
): Preventive => {
  return {
    id: base.id,
    petId: base.petId,
    category: values.category,
    name: values.name,
    intervalMonths: toIntervalMonths(values.interval),
    season: toSeason(values.seasonStartMonth, values.seasonEndMonth),
    isReminderEnabled: values.isReminderEnabled,
    givenDates: [...olderDates, values.givenOn],
  };
};

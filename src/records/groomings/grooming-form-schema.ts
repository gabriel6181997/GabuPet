import { z } from "zod";

import { type DateString } from "@/utils/date";
import { optionalText, requiredPastDate } from "@/utils/form-schema";

import { type GroomingRecord } from "../models";
import { type GroomingKind } from "../types";

/** 同じ項目・同じ日の記録は1つだけにするので、ほかの記録を渡して確かめる */
export const createGroomingFormSchema = (others: readonly GroomingRecord[]) => {
  return z
    .object({
      kind: z.custom<GroomingKind>(),
      doneOn: requiredPastDate(),
      nextDueOn: z.custom<DateString | null>(),
      isReminderEnabled: z.boolean(),
      notes: optionalText(),
    })
    .refine(
      (values) => {
        return !others.some((record) => {
          return record.kind === values.kind && record.doneOn === values.doneOn;
        });
      },
      {
        path: ["doneOn"],
        message: "validation.groomingDate",
      },
    )
    .refine(
      (values) => {
        return values.nextDueOn === null || values.nextDueOn > values.doneOn;
      },
      { path: ["nextDueOn"], message: "validation.nextDueDate" },
    );
};

type GroomingFormSchema = ReturnType<typeof createGroomingFormSchema>;

export type GroomingFormInput = z.input<GroomingFormSchema>;
export type GroomingFormValues = z.output<GroomingFormSchema>;

export const createGroomingForm = (kind: GroomingKind, today: DateString): GroomingFormInput => {
  return { kind, doneOn: today, nextDueOn: null, isReminderEnabled: true, notes: "" };
};

export const toGroomingForm = (record: GroomingRecord): GroomingFormInput => {
  return {
    kind: record.kind,
    doneOn: record.doneOn,
    nextDueOn: record.nextDueOn,
    isReminderEnabled: record.isReminderEnabled,
    notes: record.notes ?? "",
  };
};

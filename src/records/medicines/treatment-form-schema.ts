import { z } from "zod";

import { type DateString } from "@/utils/date";
import { optionalText, requiredSelect, requiredText } from "@/utils/form-schema";

import { type Treatment } from "../models";
import { type TreatmentSlot } from "../types";

const defaultTimes: Record<TreatmentSlot, string> = {
  morning: "08:00",
  noon: "12:00",
  evening: "20:00",
  bedtime: "22:00",
};

export const treatmentFormSchema = z
  .object({
    name: requiredText(),
    dose: requiredText(),
    slots: z.array(z.custom<TreatmentSlot>()).min(1, "validation.select"),
    /** 選んでいないタイミングの時刻も持っておき、選び直したときに元の時刻が出るようにする */
    times: z.custom<Record<TreatmentSlot, string>>(),
    startOn: requiredSelect<DateString>(),
    endOn: z.custom<DateString | null>(),
    isReminderEnabled: z.boolean(),
    notes: optionalText(),
  })
  .refine(
    (values) => {
      return values.endOn === null || values.startOn <= values.endOn;
    },
    { path: ["endOn"], message: "validation.endDate" },
  );

export type TreatmentFormInput = z.input<typeof treatmentFormSchema>;
export type TreatmentFormValues = z.output<typeof treatmentFormSchema>;

export const createTreatmentForm = (today: DateString): TreatmentFormInput => {
  return {
    name: "",
    dose: "",
    slots: [],
    times: defaultTimes,
    startOn: today,
    endOn: null,
    isReminderEnabled: true,
    notes: "",
  };
};

export const toTreatmentForm = (treatment: Treatment): TreatmentFormInput => {
  const times = { ...defaultTimes };

  for (const schedule of treatment.schedules) {
    times[schedule.slot] = schedule.time;
  }

  return {
    name: treatment.name,
    dose: treatment.dose,
    slots: treatment.schedules.map((schedule) => {
      return schedule.slot;
    }),
    times,
    startOn: treatment.startOn,
    endOn: treatment.endOn,
    isReminderEnabled: treatment.isReminderEnabled,
    notes: treatment.notes ?? "",
  };
};

/** あげた記録（doses）は、タイミングを減らしても残す */
export const toTreatment = (
  base: Pick<Treatment, "id" | "petId" | "doses">,
  values: TreatmentFormValues,
): Treatment => {
  return {
    id: base.id,
    petId: base.petId,
    doses: base.doses,
    name: values.name,
    dose: values.dose,
    schedules: values.slots.map((slot) => {
      return { slot, time: values.times[slot] };
    }),
    startOn: values.startOn,
    endOn: values.endOn,
    isReminderEnabled: values.isReminderEnabled,
    notes: values.notes,
  };
};

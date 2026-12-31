import { z } from "zod";

import { type DateString } from "@/utils/date";
import { formatDecimalInput } from "@/utils/decimal-input";
import { optionalPositiveNumber, optionalText, requiredPastDate } from "@/utils/form-schema";

import { type VetVisit } from "../models";
import { MAX_WEIGHT_KG } from "../weights/weight-form-schema";

/** データベースの numeric(3,1) に入る大きさ */
const MAX_TEMPERATURE_C = 99.9;

export const formatTemperatureInput = (text: string) => {
  return formatDecimalInput(text, 2, 1);
};

const visitTestSchema = z.object({ name: z.string().trim(), result: optionalText() }).refine(
  (test) => {
    return test.name !== "" || test.result === null;
  },
  { path: ["name"], message: "validation.required" },
);

export const visitFormSchema = z
  .object({
    visitedOn: requiredPastDate(),
    clinicName: optionalText(),
    weightKg: optionalPositiveNumber(MAX_WEIGHT_KG),
    temperatureC: optionalPositiveNumber(MAX_TEMPERATURE_C),
    // 名前も結果も書かなかった欄は、保存しない
    tests: z.array(visitTestSchema).transform((tests) => {
      return tests.filter((test) => {
        return test.name !== "";
      });
    }),
    /** 体重を体重の記録にも追加するか */
    isAddedToWeights: z.boolean(),
    vetSaid: optionalText(),
    nextVisitOn: z.custom<DateString | null>(),
    isReminderEnabled: z.boolean(),
  })
  .refine(
    (values) => {
      return values.nextVisitOn === null || values.nextVisitOn > values.visitedOn;
    },
    { path: ["nextVisitOn"], message: "validation.nextDueDate" },
  );

export type VisitFormInput = z.input<typeof visitFormSchema>;
export type VisitFormValues = z.output<typeof visitFormSchema>;

export const emptyVisitTest = { name: "", result: "" };

export const createVisitForm = (today: DateString): VisitFormInput => {
  return {
    visitedOn: today,
    clinicName: "",
    weightKg: "",
    temperatureC: "",
    tests: [emptyVisitTest],
    isAddedToWeights: true,
    vetSaid: "",
    nextVisitOn: null,
    isReminderEnabled: true,
  };
};

export const toVisitForm = (visit: VetVisit, hasLinkedWeight: boolean): VisitFormInput => {
  return {
    visitedOn: visit.visitedOn,
    clinicName: visit.clinicName ?? "",
    weightKg: visit.weightKg === null ? "" : String(visit.weightKg),
    temperatureC: visit.temperatureC === null ? "" : String(visit.temperatureC),
    tests:
      visit.tests.length === 0
        ? [emptyVisitTest]
        : visit.tests.map((test) => {
            return { name: test.name, result: test.result ?? "" };
          }),
    // 体重をまだ入れていないときは、あとから入れた体重が追加されるように、オンにしておく
    isAddedToWeights: hasLinkedWeight || visit.weightKg === null,
    vetSaid: visit.vetSaid ?? "",
    nextVisitOn: visit.nextVisitOn,
    isReminderEnabled: visit.isReminderEnabled,
  };
};

export const toVetVisit = (base: Pick<VetVisit, "id" | "petId" | "vetNoteId">, values: VisitFormValues): VetVisit => {
  return {
    id: base.id,
    petId: base.petId,
    vetNoteId: base.vetNoteId,
    visitedOn: values.visitedOn,
    clinicName: values.clinicName,
    weightKg: values.weightKg,
    temperatureC: values.temperatureC,
    tests: values.tests,
    vetSaid: values.vetSaid,
    nextVisitOn: values.nextVisitOn,
    isReminderEnabled: values.isReminderEnabled,
  };
};

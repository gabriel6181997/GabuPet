import { type ImageSourcePropType } from "react-native";
import { z } from "zod";

import { type Species } from "@/pets/pet";
import { type DateString } from "@/utils/date";
import { optionalText, requiredPastDate, requiredSelect } from "@/utils/form-schema";

import { type VaccineRecord } from "../models";
import { type CertificateReading } from "./read-certificate";
import { type CombinationType } from "./vaccine-types";

export type VaccineGroup = "rabies" | "combination";

export const vaccineFormSchema = z
  .object({
    group: requiredSelect<VaccineGroup>(),
    /** 混合ワクチンのときだけ使う */
    combination: z.custom<CombinationType | null>(),
    brandName: optionalText(),
    administeredOn: requiredPastDate(),
    clinicName: optionalText(),
    nextDueOn: z.custom<DateString | null>(),
    isReminderEnabled: z.boolean(),
    notes: optionalText(),
  })
  .refine(
    (values) => {
      return values.group !== "combination" || values.combination !== null;
    },
    {
      path: ["combination"],
      message: "validation.select",
      // ほかの欄にエラーがあっても、一緒に確かめる
      when: () => {
        return true;
      },
    },
  )
  .refine(
    (values) => {
      return values.nextDueOn === null || values.nextDueOn > values.administeredOn;
    },
    { path: ["nextDueOn"], message: "validation.nextDueDate" },
  );

export type VaccineFormInput = z.input<typeof vaccineFormSchema>;
export type VaccineFormValues = z.output<typeof vaccineFormSchema>;

/** 猫は混合ワクチンだけなので、はじめから選んでおく */
export const createVaccineForm = (species: Species, administeredOn: DateString | null): VaccineFormInput => {
  return {
    group: species === "cat" ? "combination" : null,
    combination: null,
    brandName: "",
    administeredOn,
    clinicName: "",
    nextDueOn: null,
    isReminderEnabled: true,
    notes: "",
  };
};

const toTypeFields = (vaccineType: VaccineRecord["vaccineType"]): Pick<VaccineFormInput, "group" | "combination"> => {
  return vaccineType === "rabies"
    ? { group: "rabies", combination: null }
    : { group: "combination", combination: vaccineType };
};

export const toVaccineForm = (record: VaccineRecord): VaccineFormInput => {
  return {
    ...toTypeFields(record.vaccineType),
    brandName: record.brandName ?? "",
    administeredOn: record.administeredOn,
    clinicName: record.clinicName ?? "",
    nextDueOn: record.nextDueOn,
    isReminderEnabled: record.isReminderEnabled,
    notes: record.notes ?? "",
  };
};

/** 読み取った値を入れる。読み取れなかった欄は空のままにして、入れ忘れに気づけるようにする */
export const toVaccineFormFromReading = (species: Species, reading: CertificateReading | null): VaccineFormInput => {
  const emptyForm = createVaccineForm(species, reading?.administeredOn ?? null);

  return {
    ...emptyForm,
    ...(reading?.vaccineType ? toTypeFields(reading.vaccineType) : {}),
    brandName: reading?.brandName ?? "",
    clinicName: reading?.clinicName ?? "",
    nextDueOn: reading?.nextDueOn ?? null,
  };
};

/** 写真はフォームの外で持つ（記録の画面でも証明書の画面でも変えられるため） */
export const toVaccineRecord = (
  base: { id: string; petId: string; certificatePhoto: ImageSourcePropType | null },
  values: VaccineFormValues,
): VaccineRecord => {
  return {
    id: base.id,
    petId: base.petId,
    certificatePhoto: base.certificatePhoto,
    vaccineType: values.group === "combination" && values.combination !== null ? values.combination : "rabies",
    brandName: values.brandName,
    administeredOn: values.administeredOn,
    clinicName: values.clinicName,
    nextDueOn: values.nextDueOn,
    isReminderEnabled: values.isReminderEnabled,
    notes: values.notes,
  };
};

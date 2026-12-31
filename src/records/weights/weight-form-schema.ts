import { z } from "zod";

import { type DateString } from "@/utils/date";
import { optionalText, requiredPastDate } from "@/utils/form-schema";

import { type WeightRecord } from "../models";

export const WEIGHT_STEP_KG = 0.05;

/** データベースの numeric(5,2) に入る大きさ */
const MAX_WEIGHT_KG = 999.99;

/** 数字と小数点だけにし、小数点以下は2桁までにする。全角の数字や、小数点の代わりのカンマも直す */
export const formatWeightInput = (text: string) => {
  const [integer, ...decimals] = text
    .normalize("NFKC")
    .replace(/[,。、]/g, ".")
    .replace(/[^0-9.]/g, "")
    .split(".");
  const kept = integer.slice(0, 3);

  return decimals.length === 0 ? kept : `${kept}.${decimals.join("").slice(0, 2)}`;
};

/** 0.05kg ずつ増減する。小数の計算のずれが出ないように、0.01kg の単位で計算する */
export const stepWeight = (text: string, stepKg: number) => {
  // 「.」だけのときは数字にならないので、0 から始める
  const grams = Math.round((Number(text) || 0) * 100) + Math.round(stepKg * 100);

  return String(Math.min(Math.max(grams, 0) / 100, MAX_WEIGHT_KG));
};

export const weightFormSchema = z.object({
  weightKg: z.string().transform((text, context) => {
    const weightKg = Number(text);

    if (!(weightKg > 0 && weightKg <= MAX_WEIGHT_KG)) {
      context.addIssue({ code: "custom", message: "validation.weight" });

      return z.NEVER;
    }

    return weightKg;
  }),
  measuredOn: requiredPastDate(),
  notes: optionalText(),
});

export type WeightFormInput = z.input<typeof weightFormSchema>;
export type WeightFormValues = z.output<typeof weightFormSchema>;

/** 前回の体重から始めると、±のボタンだけで入れられる */
export const createWeightForm = (today: DateString, previous: WeightRecord | undefined): WeightFormInput => {
  return { weightKg: previous ? String(previous.weightKg) : "", measuredOn: today, notes: "" };
};

export const toWeightForm = (record: WeightRecord): WeightFormInput => {
  return { weightKg: String(record.weightKg), measuredOn: record.measuredOn, notes: record.notes ?? "" };
};

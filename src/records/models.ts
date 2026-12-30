import { type ImageSourcePropType } from "react-native";

import { type DateString } from "@/utils/date";

import { type GroomingKind, type TreatmentSlot, type VaccineType } from "./types";

/** どの記録も、どのペットのものかを持つ */
export type PetRecord = { id: string; petId: string };

export type WeightRecord = PetRecord & {
  weightKg: number;
  measuredOn: DateString;
  notes: string | null;
  /** 通院メモから作った体重のときの、元のカルテ。体重の画面からは直さず、カルテを開く */
  vetNoteId: string | null;
};

export type GroomingRecord = PetRecord & {
  kind: GroomingKind;
  doneOn: DateString;
  nextDueOn: DateString | null;
  isReminderEnabled: boolean;
  notes: string | null;
};

export type PreventiveCategory = "heartworm" | "flea_tick" | "deworming" | "other";

export type IntervalMonths = 1 | 3 | 12;

export type Preventive = PetRecord & {
  category: PreventiveCategory;
  name: string;
  intervalMonths: IntervalMonths;
  /** あげる時期（1〜12月）。始めが終わりより大きいときは、年をまたぐ。1年中あげるときは null */
  season: { startMonth: number; endMonth: number } | null;
  isReminderEnabled: boolean;
  /** あげた日。古い順で、同じ日は1つだけ */
  givenDates: readonly DateString[];
};

export type TreatmentSchedule = {
  slot: TreatmentSlot;
  /** 08:00 の形 */
  time: string;
};

export type TreatmentDose = {
  slot: TreatmentSlot;
  /** いつの分か */
  scheduledOn: DateString;
  /** 実際にあげた時刻。08:05 の形 */
  givenTime: string;
};

export type Treatment = PetRecord & {
  name: string;
  /** 1回の量。「1錠」「適量」のように自由に書く */
  dose: string;
  schedules: readonly TreatmentSchedule[];
  startOn: DateString;
  endOn: DateString | null;
  isReminderEnabled: boolean;
  notes: string | null;
  doses: readonly TreatmentDose[];
};

export type VaccineRecord = PetRecord & {
  vaccineType: VaccineType;
  brandName: string | null;
  administeredOn: DateString;
  clinicName: string | null;
  nextDueOn: DateString | null;
  isReminderEnabled: boolean;
  certificatePhoto: ImageSourcePropType | null;
  notes: string | null;
};

/** すべてのペットの記録。どれも追加した順に並ぶ */
export type AllRecords = {
  weights: readonly WeightRecord[];
  groomings: readonly GroomingRecord[];
  preventives: readonly Preventive[];
  treatments: readonly Treatment[];
  vaccines: readonly VaccineRecord[];
};

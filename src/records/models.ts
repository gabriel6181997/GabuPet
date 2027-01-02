import { type DateString } from "@/utils/date";

import { type ConditionLevel, type DayPeriod, type GroomingKind, type TreatmentSlot, type VaccineType } from "./types";

/** どの記録も、どのペットのものかを持つ */
export type PetRecord = { id: string; petId: string };

export type WeightRecord = PetRecord & {
  weightKg: number;
  measuredOn: DateString;
  notes: string | null;
  /** 通院メモから作った体重のときの、元の通院メモ。体重の画面からは直さず、カルテを開く */
  vetVisitId: string | null;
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
  /** 証明書の写真の置き場所。写真そのものは大きいので、画面に出すときに読む */
  certificatePath: string | null;
  notes: string | null;
};

/** 1つの気になることごとのカルテ。体調の記録と通院メモは、vetNoteId でつなぐ */
export type VetNote = PetRecord & {
  /** 一番気になること（通院の理由） */
  mainConcern: string;
  /** 先生に聞きたいこと */
  questions: readonly string[];
  createdOn: DateString;
};

export type ConditionLog = PetRecord & {
  vetNoteId: string;
  loggedOn: DateString;
  period: DayPeriod;
  energy: ConditionLevel;
  appetite: ConditionLevel;
  notes: string | null;
};

export type VetVisitTest = { name: string; result: string | null };

export type VetVisit = PetRecord & {
  vetNoteId: string;
  visitedOn: DateString;
  clinicName: string | null;
  /** 体重の記録にも追加したときは、vetVisitId でつないだ体重の記録も同じ値にする */
  weightKg: number | null;
  temperatureC: number | null;
  tests: readonly VetVisitTest[];
  /** 先生から聞いたこと */
  vetSaid: string | null;
  nextVisitOn: DateString | null;
  isReminderEnabled: boolean;
};

/** すべてのペットの記録。どれも追加した順に並ぶ */
export type AllRecords = {
  weights: readonly WeightRecord[];
  groomings: readonly GroomingRecord[];
  preventives: readonly Preventive[];
  treatments: readonly Treatment[];
  vaccines: readonly VaccineRecord[];
  vetNotes: readonly VetNote[];
  conditions: readonly ConditionLog[];
  vetVisits: readonly VetVisit[];
};

/** 記録の種類 */
export type RecordKind = keyof AllRecords;

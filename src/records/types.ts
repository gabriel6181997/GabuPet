import { type DateString } from "@/utils/date";

export type VaccineType = "rabies" | "combo_3" | "combo_4" | "combo_5" | "combo_6" | "combo_7" | "combo_8" | "combo_10";

export type TreatmentSlot = "morning" | "noon" | "evening" | "bedtime";

export type DayPeriod = "am" | "pm";

/** 元気・食欲の3段階（○△✕） */
export type ConditionLevel = "good" | "fair" | "poor";

export type GroomingKind = "nail" | "ear" | "teeth";

/** ホームの「次の予定」の1行 */
export type UpcomingItem = { id: string; dueOn: DateString } & (
  | { type: "treatment"; name: string; dose: string; slot: TreatmentSlot; time: string }
  | { type: "preventive"; name: string; intervalMonths: 1 | 3 | 12 }
  | { type: "vaccine"; vaccineType: VaccineType }
  | { type: "grooming"; kind: GroomingKind; lastDoneOn: DateString }
);

/** ホームの「最近の記録」の1行 */
export type RecentItem = { id: string } & (
  | { type: "weight"; weightKg: number; diffKg: number | null; measuredOn: DateString }
  | { type: "condition"; notes: string | null; loggedOn: DateString; vetNoteId: string; mainConcern: string }
);

/** 記録タブのまとめ。記録がない種類は null */
export type RecordsSummary = {
  vaccine: { lastOn: DateString; nextDueOn: DateString | null } | null;
  medicine: { preventiveCount: number; treatmentCount: number; treatmentEndOn: DateString | null } | null;
  weight: { latestKg: number; diffKg: number | null } | null;
  grooming: {
    last: { kind: GroomingKind; doneOn: DateString };
    /** 予定日が近い順。どの項目にも次回の予定日がないときは空 */
    next: { kind: GroomingKind; dueOn: DateString }[];
  } | null;
};

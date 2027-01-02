import { addDays, type DateString, getDaysBetween } from "@/utils/date";

import { type GroomingRecord } from "../models";
import { type GroomingKind } from "../types";

/** 画面に並べる順番 */
export const groomingKinds = ["nail", "ear", "teeth"] as const satisfies readonly GroomingKind[];

/** その項目の、お手入れした日がいちばん新しい記録 */
export const findLatestGrooming = (records: readonly GroomingRecord[], kind: GroomingKind) => {
  return records
    .filter((record) => {
      return record.kind === kind;
    })
    .sort((a, b) => {
      return a.doneOn.localeCompare(b.doneOn);
    })
    .at(-1);
};

/**
 * 「今日お手入れした」を押したときの内容。次回の予定日は、前回と同じ間隔をあけた日にする。
 * 前回に次回の予定日がなければ、今回もなし
 */
export const createTodayGrooming = (previous: GroomingRecord, today: DateString): Omit<GroomingRecord, "id"> => {
  return {
    petId: previous.petId,
    kind: previous.kind,
    doneOn: today,
    nextDueOn: previous.nextDueOn && addDays(today, getDaysBetween(previous.doneOn, previous.nextDueOn)),
    isReminderEnabled: previous.isReminderEnabled,
    notes: null,
  };
};

/** 「今日お手入れした」を押してできる内容と違うか。フォームで入れた内容は、押すだけでは元に戻せない */
export const hasEnteredDetails = (records: readonly GroomingRecord[], record: GroomingRecord) => {
  const previous = findLatestGrooming(
    records.filter((other) => {
      return other.id !== record.id;
    }),
    record.kind,
  );

  if (!previous) {
    return true;
  }

  const created = createTodayGrooming(previous, record.doneOn);

  return (
    record.notes !== created.notes ||
    record.nextDueOn !== created.nextDueOn ||
    record.isReminderEnabled !== created.isReminderEnabled
  );
};

/**
 * 「今日お手入れした」を押したときに、何をするか。latest は、その項目のいちばん新しい記録。
 * もう一度押したときは今日の分を取り消す。フォームで入れた内容があれば、消す前に確かめる
 */
export const getTodayPressAction = (
  records: readonly GroomingRecord[],
  latest: GroomingRecord,
  today: DateString,
): "add" | "confirmRemove" | "remove" => {
  if (latest.doneOn !== today) {
    return "add";
  }

  return hasEnteredDetails(records, latest) ? "confirmRemove" : "remove";
};

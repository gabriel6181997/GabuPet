import { type Pet } from "@/pets/pet";
import { findLatestGrooming, groomingKinds } from "@/records/groomings/grooming-list";
import { getPreventiveStatus } from "@/records/medicines/preventive-schedule";
import { findDose } from "@/records/medicines/treatment-schedule";
import { type AllRecords, type Treatment } from "@/records/models";
import { type GroomingKind, type TreatmentSlot, type VaccineType } from "@/records/types";
import { getUpcomingVaccines } from "@/records/vaccines/vaccine-list";
import { getLatestVisits } from "@/records/vet-notes/vet-note-list";
import { addDays, type DateString, toDateString } from "@/utils/date";
import { toDateTime } from "@/utils/time";

import { type NotificationSettings } from "./notification-settings";
import { getVaccineReminderDate, getVetVisitReminderDate } from "./reminder-dates";

/** お知らせに使う記録。体重などは使わないので読まない */
export type ReminderRecords = Pick<AllRecords, "vaccines" | "preventives" | "treatments" | "groomings" | "vetVisits">;

type ReminderBase = { petId: string; recordId: string; remindAt: Date };

type DateReminder = ReminderBase &
  (
    | { type: "vaccines"; vaccineType: VaccineType; dueOn: DateString }
    | { type: "preventives"; name: string }
    | { type: "grooming"; kind: GroomingKind }
    | { type: "vetVisit"; vetNoteId: string }
  );

type DoseReminder = ReminderBase & {
  type: "treatments";
  name: string;
  slot: TreatmentSlot;
  /** 予約できた最後の分か。続きを予約するために、アプリを開いてもらう */
  isLastScheduled: boolean;
};

export type Reminder = DateReminder | DoseReminder;

/** iPhone で、1つのアプリが予約できる通知の数。超えた分はエラーなしで消え、どれが残るかは決まっていない */
export const maxReminders = 64;

/** 予定がどれだけ多くても、お薬の時間のお知らせが1件も入らないことがないように、先に入れる予定の数を抑える */
const maxDatesBeforeDoses = 40;

const createDateReminders = (
  records: ReminderRecords,
  settings: NotificationSettings,
  today: DateString,
): DateReminder[] => {
  const { enabled, reminderTime } = settings;

  const vaccines = getUpcomingVaccines(records.vaccines).flatMap(({ record, nextDueOn }): DateReminder[] => {
    return enabled.vaccines && record.isReminderEnabled
      ? [
          {
            type: "vaccines",
            petId: record.petId,
            recordId: record.id,
            remindAt: toDateTime(getVaccineReminderDate(nextDueOn), reminderTime),
            vaccineType: record.vaccineType,
            dueOn: nextDueOn,
          },
        ]
      : [];
  });

  const preventives = records.preventives.flatMap((record): DateReminder[] => {
    return enabled.preventives && record.isReminderEnabled
      ? [
          {
            type: "preventives",
            petId: record.petId,
            recordId: record.id,
            remindAt: toDateTime(getPreventiveStatus(record, today).nextDueOn, reminderTime),
            name: record.name,
          },
        ]
      : [];
  });

  const groomings = groomingKinds.flatMap((kind): DateReminder[] => {
    const record = findLatestGrooming(records.groomings, kind);

    return enabled.grooming && record?.isReminderEnabled && record.nextDueOn !== null
      ? [
          {
            type: "grooming",
            petId: record.petId,
            recordId: record.id,
            remindAt: toDateTime(record.nextDueOn, reminderTime),
            kind,
          },
        ]
      : [];
  });

  const vetVisits = getLatestVisits(records.vetVisits).flatMap((record): DateReminder[] => {
    return enabled.vetVisit && record.isReminderEnabled && record.nextVisitOn !== null
      ? [
          {
            type: "vetVisit",
            petId: record.petId,
            recordId: record.id,
            remindAt: toDateTime(getVetVisitReminderDate(record.nextVisitOn), reminderTime),
            vetNoteId: record.vetNoteId,
          },
        ]
      : [];
  });

  return [...vaccines, ...preventives, ...groomings, ...vetVisits];
};

/** そのお薬の、これからあげる分。入りきらないことがわかるように、枠の数より多く作る（今日の分は、もう過ぎていることがある） */
const createDoseReminders = (treatment: Treatment, today: DateString): DoseReminder[] => {
  const firstDay = treatment.startOn > today ? treatment.startOn : today;
  const days = Array.from({ length: maxReminders + 2 }, (_, index) => {
    return addDays(firstDay, index);
  }).filter((day) => {
    return treatment.endOn === null || day <= treatment.endOn;
  });

  return days.flatMap((day) => {
    return treatment.schedules.flatMap((schedule): DoseReminder[] => {
      // 先に「あげた」をつけた分は知らせない
      return findDose(treatment, schedule.slot, day)
        ? []
        : [
            {
              type: "treatments",
              petId: treatment.petId,
              recordId: treatment.id,
              remindAt: toDateTime(day, schedule.time),
              name: treatment.name,
              slot: schedule.slot,
              isLastScheduled: false,
            },
          ];
    });
  });
};

const sortUpcoming = <T extends ReminderBase>(reminders: readonly T[], now: Date) => {
  return reminders
    .filter((reminder) => {
      return reminder.remindAt > now;
    })
    .sort((a, b) => {
      return a.remindAt.getTime() - b.remindAt.getTime();
    });
};

/**
 * すべてのペットの、これから知らせるもの。予約できる数に限りがあるので、ワクチンなどの予定を先に入れ、
 * 残りを、毎日あるお薬の近い分に使う。お薬が入りきらないときは、アプリを開くたびに続きを入れ直す
 */
export const createReminders = (
  pets: readonly Pet[],
  records: ReminderRecords,
  settings: NotificationSettings,
  now: Date,
): Reminder[] => {
  const today = toDateString(now);

  const dates = sortUpcoming(
    pets.flatMap((pet) => {
      const isOfPet = (record: { petId: string }) => {
        return record.petId === pet.id;
      };

      return createDateReminders(
        {
          vaccines: records.vaccines.filter(isOfPet),
          preventives: records.preventives.filter(isOfPet),
          treatments: [],
          groomings: records.groomings.filter(isOfPet),
          vetVisits: records.vetVisits.filter(isOfPet),
        },
        settings,
        today,
      );
    }),
    now,
  );

  const doses = sortUpcoming(
    records.treatments.flatMap((treatment) => {
      return settings.enabled.treatments && treatment.isReminderEnabled ? createDoseReminders(treatment, today) : [];
    }),
    now,
  );

  const firstDates = dates.slice(0, maxDatesBeforeDoses);
  const scheduledDoses = doses.slice(0, maxReminders - firstDates.length);
  const otherDates = dates.slice(maxDatesBeforeDoses, maxReminders - scheduledDoses.length);

  return [
    ...firstDates,
    ...otherDates,
    ...scheduledDoses.map((dose, index) => {
      return {
        ...dose,
        isLastScheduled: doses.length > scheduledDoses.length && index === scheduledDoses.length - 1,
      };
    }),
  ];
};

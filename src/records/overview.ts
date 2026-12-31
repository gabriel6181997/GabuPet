import { type DateString } from "@/utils/date";

import { findLatestGrooming, groomingKinds } from "./groomings/grooming-list";
import { getPreventiveStatus } from "./medicines/preventive-schedule";
import { getNextDose, isTreatmentCompleted } from "./medicines/treatment-schedule";
import { type AllRecords } from "./models";
import { type RecentItem, type RecordsSummary, type UpcomingItem } from "./types";
import { getUpcomingVaccines, sortVaccines } from "./vaccines/vaccine-list";
import { sortConditions } from "./vet-notes/vet-note-list";
import { getWeightEntries } from "./weights/weight-list";

const getLatestGroomings = (records: AllRecords) => {
  return groomingKinds.flatMap((kind) => {
    return findLatestGrooming(records.groomings, kind) ?? [];
  });
};

/** ホームの「次の予定」。予定日の近い順で、同じ日の中ではお薬を先にする */
export const getUpcomingItems = (records: AllRecords, today: DateString): UpcomingItem[] => {
  const treatments = records.treatments.flatMap((treatment): UpcomingItem[] => {
    const next = getNextDose(treatment, today);

    return next
      ? [
          {
            id: treatment.id,
            type: "treatment",
            name: treatment.name,
            dose: treatment.dose,
            slot: next.schedule.slot,
            time: next.schedule.time,
            dueOn: next.dueOn,
          },
        ]
      : [];
  });

  const preventives = records.preventives.flatMap((preventive): UpcomingItem[] => {
    const status = getPreventiveStatus(preventive, today);

    return status.isOffSeason
      ? []
      : [
          {
            id: preventive.id,
            type: "preventive",
            name: preventive.name,
            intervalMonths: preventive.intervalMonths,
            dueOn: status.nextDueOn,
          },
        ];
  });

  const vaccines = getUpcomingVaccines(records.vaccines).map(({ record, nextDueOn }): UpcomingItem => {
    return { id: record.id, type: "vaccine", vaccineType: record.vaccineType, dueOn: nextDueOn };
  });

  const groomings = getLatestGroomings(records).flatMap((record): UpcomingItem[] => {
    return record.nextDueOn === null
      ? []
      : [{ id: record.id, type: "grooming", kind: record.kind, lastDoneOn: record.doneOn, dueOn: record.nextDueOn }];
  });

  return [...treatments, ...preventives, ...vaccines, ...groomings].sort((a, b) => {
    return a.dueOn.localeCompare(b.dueOn);
  });
};

/** ホームの「最近の記録」に出す、いちばん新しい体重 */
export const getRecentWeight = (records: AllRecords): RecentItem[] => {
  const latest = getWeightEntries(records.weights).at(0);

  return latest
    ? [
        {
          id: latest.record.id,
          type: "weight",
          weightKg: latest.record.weightKg,
          diffKg: latest.diffKg,
          measuredOn: latest.record.measuredOn,
        },
      ]
    : [];
};

/** ホームの「最近の記録」に出す、いちばん新しい体調の記録 */
export const getRecentCondition = (records: AllRecords): RecentItem[] => {
  const latest = sortConditions(records.conditions).at(0);
  const note = records.vetNotes.find((other) => {
    return other.id === latest?.vetNoteId;
  });

  return latest && note
    ? [
        {
          id: latest.id,
          type: "condition",
          notes: latest.notes,
          loggedOn: latest.loggedOn,
          vetNoteId: note.id,
          mainConcern: note.mainConcern,
        },
      ]
    : [];
};

const getMedicineSummary = (records: AllRecords, today: DateString): RecordsSummary["medicine"] => {
  if (records.preventives.length === 0 && records.treatments.length === 0) {
    return null;
  }

  const endDates = records.treatments
    .filter((treatment) => {
      return !isTreatmentCompleted(treatment, today);
    })
    .map((treatment) => {
      return treatment.endOn;
    });
  const hasEndlessTreatment = endDates.includes(null);

  return {
    preventiveCount: records.preventives.length,
    treatmentCount: endDates.length,
    // 終わりの決まっていないお薬があるときは、あと何日とは言えない
    treatmentEndOn: hasEndlessTreatment ? null : ([...endDates].sort().at(-1) ?? null),
  };
};

const getGroomingSummary = (records: AllRecords): RecordsSummary["grooming"] => {
  const latestGroomings = getLatestGroomings(records);
  const last = [...latestGroomings]
    .sort((a, b) => {
      return a.doneOn.localeCompare(b.doneOn);
    })
    .at(-1);

  if (!last) {
    return null;
  }

  return {
    last: { kind: last.kind, doneOn: last.doneOn },
    next: latestGroomings
      .flatMap((record) => {
        return record.nextDueOn === null ? [] : [{ kind: record.kind, dueOn: record.nextDueOn }];
      })
      .sort((a, b) => {
        return a.dueOn.localeCompare(b.dueOn);
      }),
  };
};

/** 記録タブのまとめ */
export const getRecordsSummary = (records: AllRecords, today: DateString): RecordsSummary => {
  const latestVaccine = sortVaccines(records.vaccines).at(0);
  const latestWeight = getWeightEntries(records.weights).at(0);

  return {
    vaccine: latestVaccine
      ? {
          lastOn: latestVaccine.administeredOn,
          nextDueOn: getUpcomingVaccines(records.vaccines).at(0)?.nextDueOn ?? null,
        }
      : null,
    medicine: getMedicineSummary(records, today),
    weight: latestWeight ? { latestKg: latestWeight.record.weightKg, diffKg: latestWeight.diffKg } : null,
    grooming: getGroomingSummary(records),
  };
};

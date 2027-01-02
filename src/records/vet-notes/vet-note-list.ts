import { type DateString } from "@/utils/date";

import { type AllRecords, type ConditionLog, type VetNote, type VetVisit } from "../models";

/** カルテと、それにつないだ記録。どちらも新しい順 */
export type VetNoteDetail = {
  note: VetNote;
  conditions: readonly ConditionLog[];
  visits: readonly VetVisit[];
};

type VetNoteRecords = Pick<AllRecords, "vetNotes" | "conditions" | "vetVisits">;

/** 新しい順。同じ日の中では午後を先にし、同じ時間帯の記録は、あとから追加したほうを先にする */
export const sortConditions = (conditions: readonly ConditionLog[]) => {
  return [...conditions]
    .sort((a, b) => {
      // am・pm は、文字の順がそのまま時間の順になる
      return a.loggedOn.localeCompare(b.loggedOn) || a.period.localeCompare(b.period);
    })
    .reverse();
};

const sortVisits = (visits: readonly VetVisit[]) => {
  return [...visits]
    .sort((a, b) => {
      return a.visitedOn.localeCompare(b.visitedOn);
    })
    .reverse();
};

/** カルテごとに、いちばん新しい通院だけを残す。古い通院に書いた次回の予定は、そのあとの通院で済んでいる */
export const getLatestVisits = (visits: readonly VetVisit[]) => {
  const noteIds = new Set<string>();

  return sortVisits(visits).filter((visit) => {
    const isLatest = !noteIds.has(visit.vetNoteId);
    noteIds.add(visit.vetNoteId);

    return isLatest;
  });
};

export const getVetNoteDetail = (records: VetNoteRecords, note: VetNote): VetNoteDetail => {
  return {
    note,
    conditions: sortConditions(
      records.conditions.filter((condition) => {
        return condition.vetNoteId === note.id;
      }),
    ),
    visits: sortVisits(
      records.vetVisits.filter((visit) => {
        return visit.vetNoteId === note.id;
      }),
    ),
  };
};

/** カルテの一覧。作った日の新しい順 */
export const getVetNoteDetails = (records: VetNoteRecords): VetNoteDetail[] => {
  return [...records.vetNotes]
    .sort((a, b) => {
      return a.createdOn.localeCompare(b.createdOn);
    })
    .reverse()
    .map((note) => {
      return getVetNoteDetail(records, note);
    });
};

/** 記録を始めた日。作った日より前の体調や通院をあとから入れたときは、その日にする */
export const getVetNoteStartDate = (detail: VetNoteDetail): DateString => {
  return [
    detail.note.createdOn,
    ...detail.conditions.map((condition) => {
      return condition.loggedOn;
    }),
    ...detail.visits.map((visit) => {
      return visit.visitedOn;
    }),
  ].reduce((earliest, date) => {
    return date < earliest ? date : earliest;
  });
};

/** カルテを作った日と、最後の体調の記録の日のうち、新しいほう */
const getLastActivityDate = (detail: VetNoteDetail): DateString => {
  const lastConditionDate = detail.conditions.at(0)?.loggedOn;
  const { createdOn } = detail.note;

  return lastConditionDate !== undefined && lastConditionDate > createdOn ? lastConditionDate : createdOn;
};

/** 通院がまだか、再診が残っているか */
const isOpen = (detail: VetNoteDetail, today: DateString) => {
  const lastVisit = detail.visits.at(0);

  if (!lastVisit) {
    return true;
  }

  const hasNextVisit = lastVisit.nextVisitOn !== null && lastVisit.nextVisitOn >= today;

  // 作った日とは比べない。済んだ通院をあとから入れただけのカルテが、通院の前の扱いになるため
  const hasConditionAfterVisit = detail.conditions.some((condition) => {
    return condition.loggedOn > lastVisit.visitedOn;
  });

  return hasNextVisit || hasConditionAfterVisit;
};

/**
 * 獣医師に見せる「今回のカルテ」。通院がまだのカルテと、再診が残っているカルテのうち、
 * いちばん最近に作ったか、体調を記録したものにする。カルテに「通院済み」のような印はないので、記録から決める
 */
export const findCurrentVetNote = (details: readonly VetNoteDetail[], today: DateString): VetNoteDetail | null => {
  return details
    .filter((detail) => {
      return isOpen(detail, today);
    })
    .reduce<VetNoteDetail | null>((current, detail) => {
      return current === null || getLastActivityDate(detail) > getLastActivityDate(current) ? detail : current;
    }, null);
};

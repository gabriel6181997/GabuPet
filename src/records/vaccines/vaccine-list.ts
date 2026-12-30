import { type VaccineRecord } from "../models";

/** 接種日の新しい順。同じ日の記録は、あとから追加したほうを先にする */
export const sortVaccines = (records: readonly VaccineRecord[]) => {
  return [...records]
    .sort((a, b) => {
      return a.administeredOn.localeCompare(b.administeredOn);
    })
    .reverse();
};

/**
 * 次の予定がある記録。狂犬病と混合に分け、それぞれいちばん新しい記録だけを見る
 * （古い記録の予定日は、そのあとの接種で済んでいる）。混合は、種類が変わっても1つのまとまりにする
 */
export const getUpcomingVaccines = (records: readonly VaccineRecord[]) => {
  const sorted = sortVaccines(records);
  const latestRabies = sorted.find((record) => {
    return record.vaccineType === "rabies";
  });
  const latestCombination = sorted.find((record) => {
    return record.vaccineType !== "rabies";
  });

  return [latestRabies, latestCombination]
    .flatMap((record) => {
      return record && record.nextDueOn !== null ? [{ record, nextDueOn: record.nextDueOn }] : [];
    })
    .sort((a, b) => {
      return a.nextDueOn.localeCompare(b.nextDueOn);
    });
};

/** 接種した年ごとに分ける。新しい年が先 */
export const groupVaccinesByYear = (records: readonly VaccineRecord[]) => {
  const groups = new Map<string, VaccineRecord[]>();

  for (const record of sortVaccines(records)) {
    const year = record.administeredOn.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), record]);
  }

  return [...groups].map(([year, yearRecords]) => {
    return { year, records: yearRecords };
  });
};

/** 前に入力した動物病院。新しい順で、同じ名前は1つにまとめる */
export const getRecentClinics = (records: readonly VaccineRecord[]) => {
  const names = sortVaccines(records).flatMap((record) => {
    return record.clinicName === null ? [] : [record.clinicName];
  });

  return [...new Set(names)].slice(0, 5);
};

import { addMonths, type DateString } from "@/utils/date";

import { type WeightRecord } from "../models";

export type WeightEntry = {
  record: WeightRecord;
  /** 1つ前の記録との差。いちばん古い記録では null */
  diffKg: number | null;
};

/** 測った日の古い順。同じ日の記録は、追加した順のまま並ぶ */
export const sortWeights = (records: readonly WeightRecord[]) => {
  return [...records].sort((a, b) => {
    return a.measuredOn.localeCompare(b.measuredOn);
  });
};

/** 新しい順に並べ、1つ前の記録との差をつける */
export const getWeightEntries = (records: readonly WeightRecord[]): WeightEntry[] => {
  const sorted = sortWeights(records);

  return sorted
    .map((record, index) => {
      return { record, diffKg: index === 0 ? null : record.weightKg - sorted[index - 1].weightKg };
    })
    .reverse();
};

/** その日より前（同じ日も含む）の、いちばん新しい記録 */
export const findPreviousWeight = (records: readonly WeightRecord[], measuredOn: DateString) => {
  return sortWeights(records)
    .filter((record) => {
      return record.measuredOn <= measuredOn;
    })
    .at(-1);
};

/** 直近の何か月かで、いちばん古い記録からどれだけ変わったか。比べる記録がないときは null */
export const getWeightChange = (records: readonly WeightRecord[], today: DateString, months: number) => {
  const from = addMonths(today, -months);
  const recent = sortWeights(records).filter((record) => {
    return record.measuredOn >= from;
  });

  return recent.length < 2 ? null : recent[recent.length - 1].weightKg - recent[0].weightKg;
};

import { type DateString, getDaysBetween } from "@/utils/date";

import { type WeightRecord } from "../models";

export type WeightChartPoint = {
  weightKg: number;
  measuredOn: DateString;
  /** いちばん古い点からの日数。グラフの横の位置になる */
  day: number;
  /** 日付の目盛りを出すか */
  hasLabel: boolean;
};

const tickSteps = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000];
const MAX_SECTIONS = 3;

/** 縦の目盛り。きりのよい間隔で、3段までに収める。いちばん低い点が下の端で切れないように、下は必ず空ける。小数の計算のずれが出ないように、0.01kg の単位で計算する */
export const getWeightTicks = (weights: readonly number[]) => {
  const values = weights.map((weight) => {
    return Math.round(weight * 100);
  });
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step =
    tickSteps.find((candidate) => {
      return Math.ceil(max / candidate) - Math.floor((min - 1) / candidate) <= MAX_SECTIONS;
    }) ?? tickSteps[tickSteps.length - 1];
  const isFlat = min === max;
  // 値が1つだけのときは、点がグラフの真ん中あたりに来るように上下を空ける
  const from = Math.max(0, Math.floor((min - 1) / step) * step);
  const to = (Math.ceil(max / step) + (isFlat ? 1 : 0)) * step;

  return Array.from({ length: (to - from) / step + 1 }, (_, index) => {
    return (from + step * index) / 100;
  });
};

/**
 * グラフの点。横の位置は記録の順番ではなく日数で決め、日付の間隔どおりに並べる。
 * 日付の目盛りは、重ならないものだけを、新しいほうから選ぶ
 */
export const getWeightChartPoints = (
  sortedRecords: readonly WeightRecord[],
  width: number,
  labelWidth: number,
): { points: WeightChartPoint[]; dayWidth: number } => {
  const firstDate = sortedRecords[0].measuredOn;
  const totalDays = getDaysBetween(firstDate, sortedRecords[sortedRecords.length - 1].measuredOn);
  // 1日分の幅。全部が同じ日のときは、0で割らないようにする
  const dayWidth = width / Math.max(totalDays, 1);
  let nextLabelX = Infinity;

  const points = [...sortedRecords].reverse().map((record) => {
    const day = getDaysBetween(firstDate, record.measuredOn);
    const hasLabel = nextLabelX - day * dayWidth >= labelWidth;

    if (hasLabel) {
      nextLabelX = day * dayWidth;
    }

    return { weightKg: record.weightKg, measuredOn: record.measuredOn, day, hasLabel };
  });

  return { points: points.reverse(), dayWidth };
};

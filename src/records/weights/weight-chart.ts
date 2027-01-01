import { type DateString, getDaysBetween, toDateString } from "@/utils/date";

import { type WeightRecord } from "../models";

type DayPoint = {
  measuredOn: DateString;
  /** いちばん古い記録からの日数。グラフの横の位置になる。平均の点では小数になる */
  day: number;
  weightKg: number;
};

type WeightChartDateTick = { day: number; date: DateString };

const MAX_MONTH_DAY_RANGE = 366;
/** 点の間隔（平均）がこれより狭いと、線の上下がつぶれて太い帯に見え、折れた角が実際の体重より外に飛び出す */
const MIN_POINT_GAP = 2;
const monthSteps = [1, 2, 3, 6, 12, 24, 60, 120];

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

const getDay = (point: DayPoint) => {
  return point.day;
};

const getWeightKg = (point: DayPoint) => {
  return point.weightKg;
};

const getAverage = (values: readonly number[]) => {
  return (
    values.reduce((sum, value) => {
      return sum + value;
    }, 0) / values.length
  );
};

/** 混み合う記録をまとめる単位 */
type AverageUnit = "week" | "month";

/** 記録を単位ごとにまとめ、それぞれの平均を1つの点にする。最新の記録は、まとめずに実際の体重のまま残す */
const averagePoints = (points: readonly DayPoint[], unit: AverageUnit): DayPoint[] => {
  const latest = points[points.length - 1];
  const groups = new Map<string, DayPoint[]>();

  points.slice(0, -1).forEach((point) => {
    // 週は、最新の記録の前の日からさかのぼって7日ずつ区切る
    const key =
      unit === "month" ? point.measuredOn.slice(0, 7) : String(Math.floor(Math.max(latest.day - 1 - point.day, 0) / 7));

    groups.set(key, [...(groups.get(key) ?? []), point]);
  });

  const averages = [...groups.values()].map((group) => {
    return {
      measuredOn: group[0].measuredOn,
      day: getAverage(group.map(getDay)),
      weightKg: getAverage(group.map(getWeightKg)),
    };
  });

  return [...averages, latest];
};

/** 日付の目盛り。重ならないものだけを、新しい記録から選ぶ */
const getRecordTicks = (points: readonly DayPoint[], dayWidth: number, labelWidth: number): WeightChartDateTick[] => {
  let nextLabelX = Infinity;

  return [...points]
    .reverse()
    .filter((point) => {
      const x = point.day * dayWidth;
      const hasSpace = nextLabelX - x >= labelWidth;

      if (hasSpace) {
        nextLabelX = x;
      }

      return hasSpace;
    })
    .map((point) => {
      return { day: point.day, date: point.measuredOn };
    });
};

/** 長い期間の日付の目盛り。1月・7月のようなきりのよい月の初めに、同じ間隔で置く */
const getMonthTicks = (
  firstDate: DateString,
  totalDays: number,
  dayWidth: number,
  labelWidth: number,
): WeightChartDateTick[] => {
  const [firstYear, firstMonth] = firstDate.split("-").map(Number);
  const firstIndex = firstYear * 12 + firstMonth - 1;
  // いちばん短い月でも重ならないように、1か月を28日として数える
  const step =
    monthSteps.find((months) => {
      return months * 28 * dayWidth >= labelWidth;
    }) ?? monthSteps[monthSteps.length - 1];
  const ticks: WeightChartDateTick[] = [];

  for (let index = Math.ceil(firstIndex / step) * step; ; index += step) {
    const date = toDateString(new Date(Math.floor(index / 12), index % 12, 1));
    const day = getDaysBetween(firstDate, date);

    if (day > totalDays) {
      return ticks;
    }

    // 最初の記録が月の途中だと、その月の初めはグラフの左の外になる
    if (day >= 0) {
      ticks.push({ day, date });
    }
  }
};

/**
 * グラフの点と日付の目盛り。横の位置は記録の順番ではなく日数で決め、日付の間隔どおりに並べる。
 * 線がつぶれるほど記録が混み合うときは、1週間か1か月ごとの平均にする
 */
export const getWeightChart = (sortedRecords: readonly WeightRecord[], width: number, labelWidth: number) => {
  const firstDate = sortedRecords[0].measuredOn;
  const rawPoints = sortedRecords.map((record) => {
    return {
      measuredOn: record.measuredOn,
      day: getDaysBetween(firstDate, record.measuredOn),
      weightKg: record.weightKg,
    };
  });
  const totalDays = rawPoints[rawPoints.length - 1].day;
  // 1日分の幅。全部が同じ日のときは、0で割らないようにする
  const dayWidth = width / Math.max(totalDays, 1);
  const isLong = totalDays > MAX_MONTH_DAY_RANGE;
  const isTooCrowded = width / Math.max(rawPoints.length - 1, 1) < MIN_POINT_GAP;
  const averageUnit: AverageUnit | null = isTooCrowded ? (isLong ? "month" : "week") : null;

  return {
    points: averageUnit === null ? rawPoints : averagePoints(rawPoints, averageUnit),
    dayWidth,
    averageUnit,
    /** 1年を超えると同じ「月/日」が何度も出るので、「年/月」で出す */
    isLong,
    dateTicks: isLong
      ? getMonthTicks(firstDate, totalDays, dayWidth, labelWidth)
      : getRecordTicks(rawPoints, dayWidth, labelWidth),
  };
};

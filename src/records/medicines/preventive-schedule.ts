import { addMonths, type DateString, toDateString } from "@/utils/date";

import { type Preventive } from "../models";

type Season = NonNullable<Preventive["season"]>;

const getMonth = (date: DateString) => {
  return Number(date.split("-")[1]);
};

/** 11月〜2月のように、年をまたぐ時期もある */
const isInSeason = (month: number, season: Season) => {
  return season.startMonth <= season.endMonth
    ? season.startMonth <= month && month <= season.endMonth
    : month >= season.startMonth || month <= season.endMonth;
};

/** 時期の外の日から見た、次の時期の始めの月。日にちは前回あげた日にそろえ、なければ月末にする */
const getNextSeasonDate = (outsideDate: DateString, lastGivenOn: DateString, season: Season) => {
  const [year, month] = outsideDate.split("-").map(Number);
  const seasonYear = season.startMonth > month ? year : year + 1;
  const lastDay = new Date(seasonYear, season.startMonth, 0).getDate();
  const day = Math.min(Number(lastGivenOn.split("-")[2]), lastDay);

  return toDateString(new Date(seasonYear, season.startMonth - 1, day));
};

/** 次の予定日。前回あげた日に間隔を足し、あげる時期の外になったら次の時期まで延ばす */
export const getNextPreventiveDate = (
  lastGivenOn: DateString,
  intervalMonths: Preventive["intervalMonths"],
  season: Preventive["season"],
) => {
  const dueOn = addMonths(lastGivenOn, intervalMonths);

  return season === null || isInSeason(getMonth(dueOn), season) ? dueOn : getNextSeasonDate(dueOn, lastGivenOn, season);
};

export type PreventiveStatus = {
  lastGivenOn: DateString;
  nextDueOn: DateString;
  isGivenToday: boolean;
  /** 今日の分を取り消せるか。登録したときの1件だけのときは、消すとあげた日がなくなるので取り消せない */
  isUndoable: boolean;
  /** 今があげる時期の外か（お休み中） */
  isOffSeason: boolean;
};

export const getPreventiveStatus = (preventive: Preventive, today: DateString): PreventiveStatus => {
  const lastGivenOn = preventive.givenDates[preventive.givenDates.length - 1];
  const nextDueOn = getNextPreventiveDate(lastGivenOn, preventive.intervalMonths, preventive.season);
  const isOffSeason = preventive.season !== null && !isInSeason(getMonth(today), preventive.season);

  return {
    lastGivenOn,
    // 時期の終わりにあげ忘れたままお休みに入ったときは、過ぎた予定日ではなく次の時期を出す
    nextDueOn:
      isOffSeason && preventive.season !== null && nextDueOn < today
        ? getNextSeasonDate(today, lastGivenOn, preventive.season)
        : nextDueOn,
    isGivenToday: lastGivenOn === today,
    isUndoable: lastGivenOn === today && preventive.givenDates.length > 1,
    isOffSeason,
  };
};

/** 今日の分をつける。もうついているときは外す（取り消せるかは isUndoable で確かめておく） */
export const toggleGivenToday = (preventive: Preventive, today: DateString): Preventive => {
  const others = preventive.givenDates.filter((date) => {
    return date !== today;
  });

  return {
    ...preventive,
    givenDates: others.length === preventive.givenDates.length ? [...others, today] : others,
  };
};

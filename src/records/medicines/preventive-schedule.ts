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

/** その年に始まる時期の、始めの月の予定日。日にちは前回あげた日にそろえ、なければ月末にする */
const getSeasonStartDate = (seasonYear: number, lastGivenOn: DateString, season: Season) => {
  const lastDay = new Date(seasonYear, season.startMonth, 0).getDate();
  const day = Math.min(Number(lastGivenOn.split("-")[2]), lastDay);

  return toDateString(new Date(seasonYear, season.startMonth - 1, day));
};

/** 時期の外の日から見た、次の時期の予定日 */
const getNextSeasonDate = (outsideDate: DateString, lastGivenOn: DateString, season: Season) => {
  const [year, month] = outsideDate.split("-").map(Number);

  return getSeasonStartDate(season.startMonth > month ? year : year + 1, lastGivenOn, season);
};

/** 前の時期にあげ忘れたまま今の時期に入ったときの、今の時期の予定日。今の時期の分なら null */
const getCurrentSeasonDate = (overdueOn: DateString, lastGivenOn: DateString, season: Season, today: DateString) => {
  const [year, month] = today.split("-").map(Number);
  // 11月〜2月のような時期の1月は、前の年に始まっている
  const seasonYear = season.startMonth <= month ? year : year - 1;
  // 1月〜12月のように1年中あげる薬には、時期の区切りがない
  const isAllYear = season.startMonth === (season.endMonth % 12) + 1;
  const startsOn = toDateString(new Date(seasonYear, season.startMonth - 1, 1));

  return !isAllYear && overdueOn < startsOn ? getSeasonStartDate(seasonYear, lastGivenOn, season) : null;
};

/** 前回あげた日に間隔を足した日。あげる時期の外になったら、次の時期まで延ばす */
const getScheduledDate = (
  lastGivenOn: DateString,
  intervalMonths: Preventive["intervalMonths"],
  season: Preventive["season"],
) => {
  const dueOn = addMonths(lastGivenOn, intervalMonths);

  return season === null || isInSeason(getMonth(dueOn), season) ? dueOn : getNextSeasonDate(dueOn, lastGivenOn, season);
};

/** 次の予定日。前の時期にあげ忘れた分は、過ぎた予定日ではなく、次（始まっていれば今）の時期の日にする */
export const getNextPreventiveDate = (
  lastGivenOn: DateString,
  intervalMonths: Preventive["intervalMonths"],
  season: Preventive["season"],
  today: DateString,
) => {
  const dueOn = getScheduledDate(lastGivenOn, intervalMonths, season);

  if (season === null || dueOn >= today) {
    return dueOn;
  }

  return isInSeason(getMonth(today), season)
    ? (getCurrentSeasonDate(dueOn, lastGivenOn, season, today) ?? dueOn)
    : getNextSeasonDate(today, lastGivenOn, season);
};

export type PreventiveStatus = {
  lastGivenOn: DateString;
  nextDueOn: DateString;
  isGivenToday: boolean;
  /** 今日の分を取り消せるか。登録したときの1件だけのときは、消すとあげた日がなくなるので取り消せない */
  isUndoable: boolean;
  /** 今があげる時期の外か（お休み中） */
  isOffSeason: boolean;
  /** 時期の終わりの分をつけないまま、お休みに入ったか */
  isMissedBeforeBreak: boolean;
};

export const getPreventiveStatus = (preventive: Preventive, today: DateString): PreventiveStatus => {
  const lastGivenOn = preventive.givenDates[preventive.givenDates.length - 1];
  const { intervalMonths, season } = preventive;
  const isOffSeason = season !== null && !isInSeason(getMonth(today), season);

  return {
    lastGivenOn,
    nextDueOn: getNextPreventiveDate(lastGivenOn, intervalMonths, season, today),
    isGivenToday: lastGivenOn === today,
    isUndoable: lastGivenOn === today && preventive.givenDates.length > 1,
    isOffSeason,
    isMissedBeforeBreak: isOffSeason && getScheduledDate(lastGivenOn, intervalMonths, season) < today,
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

import { useTranslation } from "react-i18next";

import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";

import { type ConditionLog, type VetVisit } from "../models";
import { conditionStyles } from "./condition-styles";
import { useConditionLabels } from "./use-condition-labels";
import { getVetNoteStartDate, type VetNoteDetail } from "./vet-note-list";

/** カルテの画面に出す文を作る */
export const useVetNoteLabels = () => {
  const { t } = useTranslation();
  const { formatDate, formatRecentDate } = useFormatters();
  const { getPeriodLabel } = useConditionLabels();
  const today = useToday();

  return {
    /** 12月26日に作成／12月18日から記録中／12月8日から記録・12月10日に通院 */
    getPeriodSummary: (detail: VetNoteDetail) => {
      const lastVisit = detail.visits.at(0);
      const start = formatRecentDate(getVetNoteStartDate(detail), today);

      if (lastVisit) {
        return t("vetNote.sinceAndVisit", { start, visit: formatRecentDate(lastVisit.visitedOn, today) });
      }

      return detail.conditions.length === 0
        ? t("vetNote.createdOn", { date: start })
        : t("vetNote.trackingSince", { date: start });
    },
    /** 通院日 12月10日・次回 2027年6月10日 */
    getVisitLabel: (visit: VetVisit) => {
      const date = formatRecentDate(visit.visitedOn, today);

      return visit.nextVisitOn === null
        ? t("vetNote.visitedOn", { date })
        : t("vetNote.visitedAndNext", { date, next: formatDate(visit.nextVisitOn) });
    },
    /** 体調の記録 3件・聞きたいこと 2件 */
    getCountsLabel: (conditionCount: number, questionCount: number) => {
      return [
        t("vetNote.conditionCount", { count: conditionCount }),
        t("vetNote.questionCount", { count: questionCount }),
      ].join(t("common.separator"));
    },
    /** 最新：12月22日 午前 元気△ 食欲△ また吐いた */
    getLatestConditionLabel: (condition: ConditionLog) => {
      return t("vetNote.latestEntry", {
        date: formatRecentDate(condition.loggedOn, today),
        period: getPeriodLabel(condition.period),
        energy: conditionStyles[condition.energy].symbol,
        appetite: conditionStyles[condition.appetite].symbol,
        note: condition.notes ?? "",
      }).trim();
    },
  };
};

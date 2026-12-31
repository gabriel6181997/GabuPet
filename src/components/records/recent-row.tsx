import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordRow } from "@/components/records/record-row";
import { useFormatters } from "@/i18n/use-formatters";
import { type RecentItem } from "@/records/types";

type RecentRowProps = { item: RecentItem };

/** ホームの「最近の記録」の1行 */
export const RecentRow = (props: RecentRowProps) => {
  const { t } = useTranslation();
  const { formatShortDate, formatNumber, formatDiff } = useFormatters();
  const item = props.item;

  if (item.type === "weight") {
    const date = formatShortDate(item.measuredOn);
    const weight = t("common.kg", { value: formatNumber(item.weightKg) });

    const handleWeightPress = () => {
      router.push("/weights");
    };

    return (
      <RecordRow
        // 1件目の体重には、比べる前回がない
        description={
          item.diffKg === null
            ? date
            : t("home.weightRecent", { date, change: t("weight.vsLast", { diff: formatDiff(item.diffKg) }) })
        }
        title={t("home.weightTitle", { weight })}
        type="weight"
        onPress={handleWeightPress}
      />
    );
  }

  const handleConditionPress = () => {
    router.push({ pathname: "/vet-notes/[noteId]", params: { noteId: item.vetNoteId } });
  };

  return (
    <RecordRow
      description={t("vetNote.noteLabelQuoted", { date: formatShortDate(item.loggedOn), title: item.mainConcern })}
      title={item.notes ?? t("vetNote.condition.title")}
      type="vetNote"
      onPress={handleConditionPress}
    />
  );
};

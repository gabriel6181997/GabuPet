import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useVetNoteLabels } from "@/records/vet-notes/use-vet-note-labels";
import { type VetNoteDetail } from "@/records/vet-notes/vet-note-list";

type VetNoteCardProps = {
  detail: VetNoteDetail;
  onPress: () => void;
};

/** カルテの一覧の1件 */
export const VetNoteCard = (props: VetNoteCardProps) => {
  const { t } = useTranslation();
  const { getVisitLabel, getCountsLabel, getLatestConditionLabel } = useVetNoteLabels();
  const { note, conditions, visits } = props.detail;
  const lastVisit = visits.at(0);
  const latestCondition = conditions.at(0);
  let description: string | null = null;

  if (lastVisit) {
    description = lastVisit.vetSaid === null ? null : t("vetNote.vetSaid", { text: lastVisit.vetSaid });
  } else if (latestCondition) {
    description = getLatestConditionLabel(latestCondition);
  }

  return (
    <Card className="gap-2" onPress={props.onPress}>
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 font-rounded-bold text-xs text-foreground-muted">
          {lastVisit ? getVisitLabel(lastVisit) : getCountsLabel(conditions.length, note.questions.length)}
        </Text>
        <Icon name="chevronRight" size={18} colorClassName="accent-foreground-muted" />
      </View>
      <Text className="font-rounded-black text-base text-foreground" numberOfLines={2}>
        {note.mainConcern}
      </Text>
      {description !== null && (
        <Text className="font-rounded-medium text-[13px] leading-[21px] text-foreground-sub" numberOfLines={2}>
          {description}
        </Text>
      )}
    </Card>
  );
};

import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { type VetNote } from "@/records/models";

type NoteLabelProps = { note: VetNote };

/** どのカルテに記録しているか。体調の記録と通院メモの、入力欄の上に出す */
export const NoteLabel = (props: NoteLabelProps) => {
  const { t } = useTranslation();

  return (
    <Text className="font-rounded-bold text-xs text-primary" numberOfLines={2}>
      {t("vetNote.noteLabel", { title: props.note.mainConcern })}
    </Text>
  );
};

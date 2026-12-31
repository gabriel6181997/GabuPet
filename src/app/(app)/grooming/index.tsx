import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { GroomingCard } from "@/components/groomings/grooming-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useToday } from "@/hooks/use-today";
import {
  createTodayGrooming,
  findLatestGrooming,
  groomingKinds,
  hasEnteredDetails,
} from "@/records/groomings/grooming-list";
import { useRecords } from "@/records/records-provider";
import { usePetRecords } from "@/records/use-pet-records";

const handleAddPress = () => {
  router.push("/grooming/new");
};

const GroomingScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const { groomings: collection } = useRecords();
  const { groomings } = usePetRecords();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteCancel = () => {
    setDeletingId(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingId !== null) {
      collection.remove(deletingId);
    }

    setDeletingId(null);
  };

  return (
    <Screen
      header={
        <ScreenHeader
          actionLabel={t("common.addWithPlus")}
          title={t("grooming.title")}
          onActionPress={handleAddPress}
        />
      }
    >
      {groomingKinds.map((kind) => {
        const latest = findLatestGrooming(groomings, kind) ?? null;

        const handleKindPress = () => {
          router.push({ pathname: "/grooming/new", params: { kind } });
        };

        const handleLastPress = () => {
          if (latest) {
            router.push({ pathname: "/grooming/[groomingId]", params: { groomingId: latest.id } });
          }
        };

        // もう一度押したときは、今日の分を取り消す。フォームで入れた内容があれば、消す前に確かめる
        const handleTodayPress = () => {
          if (latest?.doneOn === today) {
            if (hasEnteredDetails(groomings, latest)) {
              setDeletingId(latest.id);
            } else {
              collection.remove(latest.id);
            }
          } else if (latest) {
            collection.add({ ...createTodayGrooming(latest, today), id: randomUUID() });
          }
        };

        return (
          <GroomingCard
            key={kind}
            kind={kind}
            latest={latest}
            onAddPress={handleKindPress}
            onLastPress={handleLastPress}
            onTodayPress={handleTodayPress}
          />
        );
      })}
      <ConfirmDialog
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        isVisible={deletingId !== null}
        title={t("dialog.deleteRecordTitle")}
        tone="danger"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </Screen>
  );
};

export default GroomingScreen;

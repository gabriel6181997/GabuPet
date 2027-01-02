import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { GroomingCard } from "@/components/groomings/grooming-card";
import { RecordsGate } from "@/components/records/records-gate";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useDeleteDialog } from "@/hooks/use-delete-dialog";
import { useToday } from "@/hooks/use-today";
import {
  createTodayGrooming,
  findLatestGrooming,
  getTodayPressAction,
  groomingKinds,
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

  const deleteDialog = useDeleteDialog(async () => {
    return deletingId === null ? null : collection.remove(deletingId);
  });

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
      <RecordsGate kinds={["groomings"]}>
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

          const handleTodayPress = async () => {
            if (!latest) {
              return null;
            }

            const action = getTodayPressAction(groomings, latest, today);

            if (action === "add") {
              return collection.add({ ...createTodayGrooming(latest, today), id: randomUUID() });
            }

            if (action === "confirmRemove") {
              setDeletingId(latest.id);
              deleteDialog.open();

              return null;
            }

            return collection.remove(latest.id);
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
      </RecordsGate>
      <ConfirmDialog
        {...deleteDialog.dialogProps}
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        title={t("dialog.deleteRecordTitle")}
        tone="danger"
      />
    </Screen>
  );
};

export default GroomingScreen;

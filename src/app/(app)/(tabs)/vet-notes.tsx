import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { TabScreenHeader } from "@/components/ui/tab-screen-header";
import { VetNoteCard } from "@/components/vet-notes/vet-note-card";
import { usePetRecords } from "@/records/use-pet-records";
import { getVetNoteDetails } from "@/records/vet-notes/vet-note-list";

const handleCreatePress = () => {
  router.push("/vet-notes/new");
};

const VetNotesScreen = () => {
  const { t } = useTranslation();
  const details = getVetNoteDetails(usePetRecords());

  return (
    <Screen header={<TabScreenHeader subtitle={t("vetNote.listLead")} title={t("vetNote.title")} />} isTab>
      <Button icon="plus" label={t("vetNote.create")} variant="dashed" onPress={handleCreatePress} />
      <RecordsGate kinds={["vetNotes", "conditions", "vetVisits"]}>
        {details.length === 0 && (
          <>
            <EmptyState message={t("vetNote.noNotes")} />
            <Paragraph text={t("vetNote.createLead")} />
          </>
        )}
        {details.map((detail) => {
          const handlePress = () => {
            router.push({ pathname: "/vet-notes/[noteId]", params: { noteId: detail.note.id } });
          };

          return <VetNoteCard key={detail.note.id} detail={detail} onPress={handlePress} />;
        })}
      </RecordsGate>
    </Screen>
  );
};

export default VetNotesScreen;

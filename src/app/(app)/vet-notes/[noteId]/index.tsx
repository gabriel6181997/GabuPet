import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { AddButton } from "@/components/vet-notes/add-button";
import { ConditionTable } from "@/components/vet-notes/condition-table";
import { CreatedNotice } from "@/components/vet-notes/created-notice";
import { DeleteVetNote } from "@/components/vet-notes/delete-vet-note";
import { FirstVisitCard } from "@/components/vet-notes/first-visit-card";
import { MainConcern } from "@/components/vet-notes/main-concern";
import { QuestionCard } from "@/components/vet-notes/question-card";
import { SectionCard } from "@/components/vet-notes/section-card";
import { VisitCard } from "@/components/vet-notes/visit-card";
import { useRecordsStatus } from "@/records/use-records-status";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVetNoteLabels } from "@/records/vet-notes/use-vet-note-labels";

// 体調や通院メモだけ読めなかったときに、「記録なし」と出さないように、3つともそろうのを待つ
const noteKinds = ["vetNotes", "conditions", "vetVisits"] as const;

const VetNoteScreen = () => {
  const { t } = useTranslation();
  const { noteId, isNew } = useLocalSearchParams<{ noteId: string; isNew?: string }>();
  const { detail, deleteVetNote } = useVetNote(noteId);
  const { status } = useRecordsStatus(noteKinds);
  const { getPeriodSummary } = useVetNoteLabels();

  if (!detail || status !== "ready") {
    return (
      <RecordsGate kinds={noteKinds} screenTitle={t("vetNote.title")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const { note, conditions, visits } = detail;

  const handleEditPress = () => {
    router.push({ pathname: "/vet-notes/[noteId]/edit", params: { noteId } });
  };

  const handleAddQuestionPress = () => {
    router.push({ pathname: "/vet-notes/[noteId]/edit", params: { noteId, hasNewQuestion: "true" } });
  };

  const handleLogConditionPress = () => {
    router.push({ pathname: "/vet-notes/[noteId]/conditions/new", params: { noteId } });
  };

  const handleConditionPress = (conditionId: string) => {
    router.push({ pathname: "/vet-notes/[noteId]/conditions/[conditionId]", params: { noteId, conditionId } });
  };

  const handleAddVisitPress = () => {
    router.push({ pathname: "/vet-notes/[noteId]/visits/new", params: { noteId } });
  };

  const handleLaterPress = () => {
    router.setParams({ isNew: undefined });
  };

  const handleDelete = () => {
    return deleteVetNote();
  };

  return (
    <Screen
      header={
        <ScreenHeader actionLabel={t("common.edit")} title={t("vetNote.title")} onActionPress={handleEditPress} />
      }
    >
      {isNew && conditions.length === 0 && (
        <CreatedNotice onLaterPress={handleLaterPress} onLogPress={handleLogConditionPress} />
      )}
      <Paragraph text={getPeriodSummary(detail)} variant="note" />
      <MainConcern text={note.mainConcern} />
      <SectionCard title={t("vetNote.condition.title")} tone="vetNote">
        <ConditionTable conditions={conditions} onRowPress={handleConditionPress} />
        <AddButton label={t("vetNote.condition.log")} tone="vetNote" onPress={handleLogConditionPress} />
      </SectionCard>
      <QuestionCard questions={note.questions}>
        <AddButton label={t("vetNote.addQuestion")} tone="question" onPress={handleAddQuestionPress} />
      </QuestionCard>
      {visits.map((visit) => {
        const handleVisitEditPress = () => {
          router.push({
            pathname: "/vet-notes/[noteId]/visits/[visitId]",
            params: { noteId, visitId: visit.id },
          });
        };

        return <VisitCard key={visit.id} visit={visit} onEditPress={handleVisitEditPress} />;
      })}
      {visits.length === 0 ? (
        <FirstVisitCard onPress={handleAddVisitPress} />
      ) : (
        <AddButton label={t("vetNote.visit.addAnother")} tone="visit" onPress={handleAddVisitPress} />
      )}
      <DeleteVetNote onDelete={handleDelete} />
    </Screen>
  );
};

export default VetNoteScreen;

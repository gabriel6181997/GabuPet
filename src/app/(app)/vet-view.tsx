import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { RecordsGate } from "@/components/records/records-gate";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ConditionTable } from "@/components/vet-notes/condition-table";
import { MainConcern } from "@/components/vet-notes/main-concern";
import { QuestionCard } from "@/components/vet-notes/question-card";
import { SectionCard } from "@/components/vet-notes/section-card";
import { HealthTiles } from "@/components/vet-view/health-tiles";
import { MedicineSummaryCard } from "@/components/vet-view/medicine-summary-card";
import { PetProfileCard } from "@/components/vet-view/pet-profile-card";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { usePetRecords } from "@/records/use-pet-records";
import { findCurrentVetNote, getVetNoteDetails } from "@/records/vet-notes/vet-note-list";
import { useSession } from "@/session/session-provider";

// 獣医師に見せるので、1つでも読めていなければ、「記録なし」と出さずに待つ
const vetViewKinds = [
  "vaccines",
  "weights",
  "preventives",
  "treatments",
  "vetNotes",
  "conditions",
  "vetVisits",
] as const;

const VetViewScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { owner } = useSession();
  const petRecords = usePetRecords();
  const current = findCurrentVetNote(getVetNoteDetails(petRecords), today);

  return (
    <Screen header={<ScreenHeader isWhite title={t("vetView.title")} />} isWhite>
      <PetProfileCard ownerName={owner?.name ?? null} pet={pet} />
      <RecordsGate kinds={vetViewKinds}>
        <HealthTiles vaccines={petRecords.vaccines} weights={petRecords.weights} />
        <SectionCard title={t("vetView.thisVisit")} tone="vetNote">
          {current === null ? (
            <Text className="font-rounded-medium text-[13px] text-foreground-muted">{t("vetView.noNote")}</Text>
          ) : (
            <>
              <MainConcern text={current.note.mainConcern} />
              <ConditionTable conditions={current.conditions} />
            </>
          )}
        </SectionCard>
        {current !== null && current.note.questions.length > 0 && <QuestionCard questions={current.note.questions} />}
        <MedicineSummaryCard preventives={petRecords.preventives} treatments={petRecords.treatments} />
      </RecordsGate>
    </Screen>
  );
};

export default VetViewScreen;

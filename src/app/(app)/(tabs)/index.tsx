import { useTranslation } from "react-i18next";

import { HomeHeader } from "@/components/home/home-header";
import { VetViewCard } from "@/components/home/vet-view-card";
import { PetCard } from "@/components/pets/pet-card";
import { RecentRow } from "@/components/records/recent-row";
import { RecordsGate } from "@/components/records/records-gate";
import { UpcomingRow } from "@/components/records/upcoming-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { SectionTitle } from "@/components/ui/section-title";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { getRecentCondition, getRecentWeight, getRecordsSummary, getUpcomingItems } from "@/records/overview";
import { usePetRecords } from "@/records/use-pet-records";

const HomeScreen = () => {
  const { t } = useTranslation();
  const selectedPet = useSelectedPet();
  const today = useToday();
  const petRecords = usePetRecords();
  const upcoming = getUpcomingItems(petRecords, today);
  const recent = [...getRecentWeight(petRecords), ...getRecentCondition(petRecords)];
  const summary = getRecordsSummary(petRecords, today);

  return (
    <Screen header={<HomeHeader pet={selectedPet} />} isTab>
      <PetCard latestWeightKg={summary.weight?.latestKg ?? null} pet={selectedPet} />

      <SectionTitle title={t("home.nextDue")} />
      <RecordsGate kinds={["vaccines", "preventives", "treatments", "groomings"]}>
        {upcoming.length === 0 && <EmptyState message={t("home.noUpcoming")} />}
        {upcoming.map((item) => {
          return <UpcomingRow key={item.id} item={item} />;
        })}
      </RecordsGate>

      <VetViewCard />

      <SectionTitle title={t("home.recent")} />
      <RecordsGate kinds={["weights", "vetNotes", "conditions"]}>
        {recent.length === 0 && <EmptyState message={t("home.noRecent")} />}
        {recent.map((item) => {
          return <RecentRow key={item.id} item={item} />;
        })}
      </RecordsGate>
    </Screen>
  );
};

export default HomeScreen;

import { useTranslation } from "react-i18next";

import { HomeHeader } from "@/components/home/home-header";
import { VetViewCard } from "@/components/home/vet-view-card";
import { PetCard } from "@/components/pets/pet-card";
import { RecentRow } from "@/components/records/recent-row";
import { UpcomingRow } from "@/components/records/upcoming-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { SectionTitle } from "@/components/ui/section-title";
import { useSelectedPet } from "@/pets/pet-provider";
import { getSampleRecords } from "@/sample-data/pet-records";

const HomeScreen = () => {
  const { t } = useTranslation();
  const selectedPet = useSelectedPet();
  const { upcoming, recent, summary } = getSampleRecords(selectedPet.id);

  return (
    <Screen header={<HomeHeader pet={selectedPet} />} isTab>
      <PetCard latestWeightKg={summary.weight?.latestKg ?? null} pet={selectedPet} />

      <SectionTitle title={t("home.nextDue")} />
      {upcoming.length === 0 && <EmptyState message={t("home.noUpcoming")} />}
      {upcoming.map((item) => {
        return <UpcomingRow key={item.id} item={item} />;
      })}

      <VetViewCard />

      <SectionTitle title={t("home.recent")} />
      {recent.length === 0 && <EmptyState message={t("home.noRecent")} />}
      {recent.map((item) => {
        return <RecentRow key={item.id} item={item} />;
      })}
    </Screen>
  );
};

export default HomeScreen;

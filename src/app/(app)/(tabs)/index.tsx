import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/empty-state";
import { HomeHeader } from "@/components/home-header";
import { PetCard } from "@/components/pet-card";
import { RecentRow } from "@/components/recent-row";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { UpcomingRow } from "@/components/upcoming-row";
import { VetViewCard } from "@/components/vet-view-card";
import { usePets } from "@/pets/pet-provider";
import { getSampleRecords } from "@/sample-data/pet-records";

const HomeScreen = () => {
  const { t } = useTranslation();
  const { selectedPet } = usePets();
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

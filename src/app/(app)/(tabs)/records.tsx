import { type Href, router } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordSummaryCard } from "@/components/records/record-summary-card";
import { Screen } from "@/components/ui/screen";
import { TabScreenHeader } from "@/components/ui/tab-screen-header";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { getRecordsSummary } from "@/records/overview";
import { type RecordKind } from "@/records/record-queries";
import { usePetRecords } from "@/records/use-pet-records";
import { useRecordStats } from "@/records/use-record-stats";

const cards = [
  { type: "vaccine", kinds: ["vaccines"], titleKey: "vaccine.title", href: "/vaccines" },
  { type: "medicine", kinds: ["preventives", "treatments"], titleKey: "medicine.title", href: "/medicines" },
  { type: "weight", kinds: ["weights"], titleKey: "weight.title", href: "/weights" },
  { type: "grooming", kinds: ["groomings"], titleKey: "grooming.title", href: "/grooming" },
] as const satisfies { type: string; kinds: RecordKind[]; titleKey: string; href: Href }[];

const RecordsScreen = () => {
  const { t } = useTranslation();
  const selectedPet = useSelectedPet();
  const today = useToday();
  const petRecords = usePetRecords();
  const stats = useRecordStats(getRecordsSummary(petRecords, today));

  return (
    <Screen
      header={<TabScreenHeader subtitle={t("pet.recordsOf", { name: selectedPet.name })} title={t("records.title")} />}
      isTab
    >
      {cards.map((card) => {
        const handlePress = () => {
          router.push(card.href);
        };

        return (
          <RecordSummaryCard
            key={card.type}
            kinds={card.kinds}
            stats={stats[card.type]}
            title={t(card.titleKey)}
            type={card.type}
            onPress={handlePress}
          />
        );
      })}
    </Screen>
  );
};

export default RecordsScreen;

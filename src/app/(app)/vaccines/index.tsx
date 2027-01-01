import { router } from "expo-router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { RecordsGate } from "@/components/records/records-gate";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { NextVaccineCard } from "@/components/vaccines/next-vaccine-card";
import { VaccinePetBar } from "@/components/vaccines/vaccine-pet-bar";
import { VaccineRow } from "@/components/vaccines/vaccine-row";
import { useFormatters } from "@/i18n/use-formatters";
import { useSelectedPet } from "@/pets/pet-provider";
import { usePetRecords } from "@/records/use-pet-records";
import { getUpcomingVaccines, groupVaccinesByYear } from "@/records/vaccines/vaccine-list";

const handleAddPress = () => {
  router.push("/vaccines/new");
};

const VaccinesScreen = () => {
  const { t } = useTranslation();
  const { formatYear } = useFormatters();
  const pet = useSelectedPet();
  const { vaccines } = usePetRecords();

  return (
    <Screen
      header={
        <ScreenHeader actionLabel={t("common.addWithPlus")} title={t("vaccine.title")} onActionPress={handleAddPress} />
      }
    >
      <RecordsGate kinds={["vaccines"]}>
        {pet.species === "dog" && <VaccinePetBar pet={pet} />}
        {getUpcomingVaccines(vaccines).map(({ record, nextDueOn }) => {
          return <NextVaccineCard key={record.id} nextDueOn={nextDueOn} record={record} />;
        })}
        {vaccines.length === 0 && <EmptyState actionLabel={t("grooming.addRecord")} onActionPress={handleAddPress} />}
        {groupVaccinesByYear(vaccines).map((group) => {
          return (
            <Fragment key={group.year}>
              <Text accessibilityRole="header" className="mt-1 font-rounded-black text-sm text-foreground-sub">
                {formatYear(group.records[0].administeredOn)}
              </Text>
              {group.records.map((record) => {
                const handlePress = () => {
                  router.push({ pathname: "/vaccines/[vaccineId]", params: { vaccineId: record.id } });
                };

                return <VaccineRow key={record.id} record={record} onPress={handlePress} />;
              })}
            </Fragment>
          );
        })}
      </RecordsGate>
    </Screen>
  );
};

export default VaccinesScreen;

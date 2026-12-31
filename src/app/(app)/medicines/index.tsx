import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { MedicineTabs } from "@/components/medicines/medicine-tabs";
import { PreventiveList } from "@/components/medicines/preventive-list";
import { TreatmentList } from "@/components/medicines/treatment-list";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useMedicineTab } from "@/records/medicines/use-medicine-tab";

const MedicinesScreen = () => {
  const { t } = useTranslation();
  const { tab, handleTabChange } = useMedicineTab();

  const handleAddPress = () => {
    router.push({ pathname: "/medicines/new", params: { tab } });
  };

  return (
    <Screen
      header={
        <ScreenHeader
          actionLabel={t("common.addWithPlus")}
          title={t("medicine.title")}
          onActionPress={handleAddPress}
        />
      }
    >
      <MedicineTabs value={tab} onChange={handleTabChange} />
      {tab === "preventive" ? <PreventiveList /> : <TreatmentList />}
    </Screen>
  );
};

export default MedicinesScreen;

import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { MedicineTabs } from "@/components/medicines/medicine-tabs";
import { PreventiveForm } from "@/components/medicines/preventive-form";
import { TreatmentForm } from "@/components/medicines/treatment-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import {
  createPreventiveForm,
  type PreventiveFormValues,
  toPreventive,
} from "@/records/medicines/preventive-form-schema";
import { createTreatmentForm, toTreatment, type TreatmentFormValues } from "@/records/medicines/treatment-form-schema";
import { useMedicineTab } from "@/records/medicines/use-medicine-tab";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";

const handlePreventiveAdded = () => {
  router.dismissTo({ pathname: "/medicines", params: { tab: "preventive" } });
};

const handleTreatmentAdded = () => {
  router.dismissTo({ pathname: "/medicines", params: { tab: "treatment" } });
};

const NewMedicineScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { preventives, treatments } = useRecords();
  const preventiveCreator = useRecordCreator(preventives, handlePreventiveAdded);
  const treatmentCreator = useRecordCreator(treatments, handleTreatmentAdded);
  const { tab, handleTabChange } = useMedicineTab();
  const tabs = <MedicineTabs value={tab} onChange={handleTabChange} />;

  const handlePreventiveSave = (values: PreventiveFormValues) => {
    return preventiveCreator.addRecord(toPreventive({ id: preventiveCreator.recordId, petId: pet.id }, [], values));
  };

  const handleTreatmentSave = (values: TreatmentFormValues) => {
    return treatmentCreator.addRecord(toTreatment({ id: treatmentCreator.recordId, petId: pet.id, doses: [] }, values));
  };

  return tab === "preventive" ? (
    <PreventiveForm
      defaultValues={createPreventiveForm(today)}
      header={tabs}
      title={t("medicine.addPreventive")}
      onSave={handlePreventiveSave}
    />
  ) : (
    <TreatmentForm
      defaultValues={createTreatmentForm(today)}
      header={tabs}
      title={t("medicine.addTreatment")}
      onSave={handleTreatmentSave}
    />
  );
};

export default NewMedicineScreen;

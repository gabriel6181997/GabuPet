import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { WeightForm } from "@/components/weights/weight-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { usePetRecords } from "@/records/use-pet-records";
import { useRecordCreator } from "@/records/use-record-creator";
import { createWeightForm, type WeightFormValues } from "@/records/weights/weight-form-schema";
import { sortWeights } from "@/records/weights/weight-list";

const handleAdded = () => {
  router.dismissTo("/weights");
};

const NewWeightForm = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const petRecords = usePetRecords();
  const { weights } = useRecords();
  const { recordId, addRecord } = useRecordCreator(weights, handleAdded);
  const [defaultValues] = useState(() => {
    return createWeightForm(today, sortWeights(petRecords.weights).at(-1));
  });

  const handleSave = (values: WeightFormValues) => {
    return addRecord({ ...values, id: recordId, petId: pet.id, vetVisitId: null });
  };

  return <WeightForm defaultValues={defaultValues} title={t("weight.logTitle")} onSave={handleSave} />;
};

/** 最初の値に前回の体重を入れるので、読み終えてからフォームを作る */
const NewWeightScreen = () => {
  const { t } = useTranslation();

  return (
    <RecordsGate kinds={["weights"]} screenTitle={t("weight.logTitle")}>
      <NewWeightForm />
    </RecordsGate>
  );
};

export default NewWeightScreen;

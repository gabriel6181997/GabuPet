import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { WeightForm } from "@/components/weights/weight-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { usePetRecords } from "@/records/use-pet-records";
import { createWeightForm, type WeightFormValues } from "@/records/weights/weight-form-schema";
import { sortWeights } from "@/records/weights/weight-list";

const NewWeightScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const petRecords = usePetRecords();
  const { weights } = useRecords();
  const [defaultValues] = useState(() => {
    return createWeightForm(today, sortWeights(petRecords.weights).at(-1));
  });

  const handleSave = (values: WeightFormValues) => {
    weights.add({ ...values, id: randomUUID(), petId: pet.id, vetVisitId: null });
    router.dismissTo("/weights");
  };

  return <WeightForm defaultValues={defaultValues} title={t("weight.logTitle")} onSave={handleSave} />;
};

export default NewWeightScreen;

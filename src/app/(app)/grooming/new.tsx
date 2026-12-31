import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { GroomingForm } from "@/components/groomings/grooming-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { createGroomingForm, type GroomingFormValues } from "@/records/groomings/grooming-form-schema";
import { groomingKinds } from "@/records/groomings/grooming-list";
import { useRecords } from "@/records/records-provider";

const NewGroomingScreen = () => {
  const { t } = useTranslation();
  // 項目を選んで開いたときは、その項目を選んだ状態にする
  const params = useLocalSearchParams<{ kind?: string }>();
  const today = useToday();
  const pet = useSelectedPet();
  const { groomings } = useRecords();
  const kind =
    groomingKinds.find((other) => {
      return other === params.kind;
    }) ?? "nail";

  const handleSave = (values: GroomingFormValues) => {
    groomings.add({ ...values, id: randomUUID(), petId: pet.id });
    router.dismissTo("/grooming");
  };

  return (
    <GroomingForm defaultValues={createGroomingForm(kind, today)} title={t("grooming.logTitle")} onSave={handleSave} />
  );
};

export default NewGroomingScreen;

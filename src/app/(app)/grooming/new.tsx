import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { GroomingForm } from "@/components/groomings/grooming-form";
import { RecordsGate } from "@/components/records/records-gate";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { createGroomingForm, type GroomingFormValues } from "@/records/groomings/grooming-form-schema";
import { groomingKinds } from "@/records/groomings/grooming-list";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";

const handleAdded = () => {
  router.dismissTo("/grooming");
};

const NewGroomingScreen = () => {
  const { t } = useTranslation();
  // 項目を選んで開いたときは、その項目を選んだ状態にする
  const params = useLocalSearchParams<{ kind?: string }>();
  const today = useToday();
  const pet = useSelectedPet();
  const { groomings } = useRecords();
  const { recordId, addRecord } = useRecordCreator(groomings, handleAdded);
  const kind =
    groomingKinds.find((other) => {
      return other === params.kind;
    }) ?? "nail";

  const handleSave = (values: GroomingFormValues) => {
    return addRecord({ ...values, id: recordId, petId: pet.id });
  };

  // 同じ日の記録があるかを確かめるので、読み終えてから入力してもらう
  return (
    <RecordsGate kinds={["groomings"]} screenTitle={t("grooming.logTitle")}>
      <GroomingForm
        defaultValues={createGroomingForm(kind, today)}
        title={t("grooming.logTitle")}
        onSave={handleSave}
      />
    </RecordsGate>
  );
};

export default NewGroomingScreen;

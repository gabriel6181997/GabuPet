import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { GroomingForm } from "@/components/groomings/grooming-form";
import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { type GroomingFormValues, toGroomingForm } from "@/records/groomings/grooming-form-schema";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";

const EditGroomingScreen = () => {
  const { t } = useTranslation();
  const { groomingId } = useLocalSearchParams<{ groomingId: string }>();
  const { groomings } = useRecords();
  const { record, saveRecord, deleteRecord } = useRecordEditor(groomings, groomingId, "/grooming");

  if (!record) {
    return (
      <RecordsGate kinds={["groomings"]} screenTitle={t("grooming.editTitle")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: GroomingFormValues) => {
    return saveRecord((base) => {
      return { ...base, ...values };
    });
  };

  const handleDelete = () => {
    return deleteRecord();
  };

  return (
    <GroomingForm
      key={record.id}
      defaultValues={toGroomingForm(record)}
      recordId={record.id}
      title={t("grooming.editTitle")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditGroomingScreen;

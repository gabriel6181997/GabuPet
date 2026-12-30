import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { NotFound } from "@/components/ui/not-found";
import { WeightForm } from "@/components/weights/weight-form";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { toWeightForm, type WeightFormValues } from "@/records/weights/weight-form-schema";

const EditWeightScreen = () => {
  const { t } = useTranslation();
  const { weightId } = useLocalSearchParams<{ weightId: string }>();
  const { weights } = useRecords();
  const { record, saveRecord, deleteRecord } = useRecordEditor(weights, weightId, "/weights");

  if (!record) {
    return <NotFound />;
  }

  const handleSave = (values: WeightFormValues) => {
    saveRecord({ ...record, ...values });
  };

  const handleDelete = () => {
    deleteRecord();
  };

  return (
    <WeightForm
      key={record.id}
      defaultValues={toWeightForm(record)}
      recordId={record.id}
      title={t("weight.editTitle")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditWeightScreen;

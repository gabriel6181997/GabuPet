import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { CertificatePhotoField } from "@/components/vaccines/certificate-photo-field";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { toVaccineForm, toVaccineRecord, type VaccineFormValues } from "@/records/vaccines/vaccine-form-schema";

const EditVaccineScreen = () => {
  const { t } = useTranslation();
  const { vaccineId } = useLocalSearchParams<{ vaccineId: string }>();
  const { vaccines } = useRecords();
  const { record, saveRecord, deleteRecord } = useRecordEditor(vaccines, vaccineId, "/vaccines");

  if (!record) {
    return (
      <RecordsGate kinds={["vaccines"]} screenTitle={t("vaccine.recordTitle")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VaccineFormValues) => {
    return saveRecord(toVaccineRecord(record, values));
  };

  const handleDelete = () => {
    return deleteRecord();
  };

  // 証明書の画面（13b）からも変えられるので、「変更を保存」を待たずにその場で保存する
  const handlePhotoChange = (certificatePhoto: ImageSourcePropType | null) => {
    return vaccines.update({ ...record, certificatePhoto });
  };

  const handleZoom = () => {
    router.push({ pathname: "/vaccines/[vaccineId]/certificate", params: { vaccineId: record.id } });
  };

  return (
    <VaccineForm
      key={record.id}
      defaultValues={toVaccineForm(record)}
      photoField={
        <CertificatePhotoField photo={record.certificatePhoto} onChange={handlePhotoChange} onZoom={handleZoom} />
      }
      title={t("vaccine.recordTitle")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditVaccineScreen;

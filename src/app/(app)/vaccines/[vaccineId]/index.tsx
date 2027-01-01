import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { CertificatePhotoField } from "@/components/vaccines/certificate-photo-field";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { useStoredPhoto } from "@/photos/use-stored-photo";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { deleteAllCertificates, getCertificateLocation } from "@/records/vaccines/certificate-photos";
import { useCertificateEditor } from "@/records/vaccines/use-certificate-editor";
import { toVaccineForm, toVaccineRecord, type VaccineFormValues } from "@/records/vaccines/vaccine-form-schema";

const EditVaccineScreen = () => {
  const { t } = useTranslation();
  const { vaccineId } = useLocalSearchParams<{ vaccineId: string }>();
  const { vaccines } = useRecords();
  const { record, openedRecord, saveRecord, deleteRecord } = useRecordEditor(vaccines, vaccineId, "/vaccines");
  const { replacePhoto, deletePhoto } = useCertificateEditor();
  const certificatePath = record?.certificatePath ?? null;
  const certificate = useStoredPhoto(certificatePath === null ? null : getCertificateLocation(certificatePath));

  if (!record || !openedRecord) {
    return (
      <RecordsGate kinds={["vaccines"]} screenTitle={t("vaccine.recordTitle")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VaccineFormValues) => {
    return saveRecord((base) => {
      return toVaccineRecord(base, values);
    });
  };

  const handleDelete = () => {
    return deleteRecord(() => {
      return deleteAllCertificates(record);
    });
  };

  // 証明書の画面（13b）からも変えられるので、「変更を保存」を待たずにその場で保存する
  const handlePhotoChange = (photo: ImageSourcePropType) => {
    return replacePhoto(record, photo);
  };

  const handlePhotoDelete = () => {
    return deletePhoto(record);
  };

  const handleZoom = () => {
    router.push({ pathname: "/vaccines/[vaccineId]/certificate", params: { vaccineId: record.id } });
  };

  return (
    <VaccineForm
      key={record.id}
      defaultValues={toVaccineForm(openedRecord)}
      photoField={
        <CertificatePhotoField
          photo={certificatePath === null ? null : certificate}
          onChange={handlePhotoChange}
          onDelete={handlePhotoDelete}
          onZoom={handleZoom}
        />
      }
      title={t("vaccine.recordTitle")}
      onDelete={handleDelete}
      onSave={handleSave}
    />
  );
};

export default EditVaccineScreen;

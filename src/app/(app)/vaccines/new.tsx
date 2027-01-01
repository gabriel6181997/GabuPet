import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { CertificatePhotoField } from "@/components/vaccines/certificate-photo-field";
import { ScanCard } from "@/components/vaccines/scan-card";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";
import { useCertificateScan } from "@/records/vaccines/certificate-scan-provider";
import { createVaccineForm, toVaccineRecord, type VaccineFormValues } from "@/records/vaccines/vaccine-form-schema";

const handleAdded = () => {
  router.dismissTo("/vaccines");
};

const NewVaccineScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { vaccines } = useRecords();
  const { recordId, addRecord } = useRecordCreator(vaccines, handleAdded);
  const { startScan } = useCertificateScan();
  const [photo, setPhoto] = useState<ImageSourcePropType | null>(null);

  const handleScanPick = (certificate: ImageSourcePropType) => {
    startScan(certificate, pet.species);
    router.push("/vaccines/scan");
  };

  const handlePhotoChange = async (nextPhoto: ImageSourcePropType | null) => {
    setPhoto(nextPhoto);

    // 写真は「保存する」で一緒に保存するので、ここで失敗することはない
    return null;
  };

  const handleSave = (values: VaccineFormValues) => {
    return addRecord(toVaccineRecord({ id: recordId, petId: pet.id, certificatePhoto: photo }, values));
  };

  return (
    <VaccineForm
      defaultValues={createVaccineForm(pet.species, today)}
      header={<ScanCard onPick={handleScanPick} />}
      photoField={<CertificatePhotoField photo={photo} onChange={handlePhotoChange} />}
      title={t("vaccine.logTitle")}
      onSave={handleSave}
    />
  );
};

export default NewVaccineScreen;

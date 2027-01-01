import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { CertificatePhotoField } from "@/components/vaccines/certificate-photo-field";
import { ScanCard } from "@/components/vaccines/scan-card";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { useToday } from "@/hooks/use-today";
import { useSelectedPet } from "@/pets/pet-provider";
import { useCertificateScan } from "@/records/vaccines/certificate-scan-provider";
import { useVaccineCreator } from "@/records/vaccines/use-vaccine-creator";
import { createVaccineForm, type VaccineFormValues } from "@/records/vaccines/vaccine-form-schema";

const handleAdded = () => {
  router.dismissTo("/vaccines");
};

const NewVaccineScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const pet = useSelectedPet();
  const { addVaccine } = useVaccineCreator(handleAdded);
  const { startScan } = useCertificateScan();
  const [photo, setPhoto] = useState<ImageSourcePropType | null>(null);

  const handleScanPick = (certificate: ImageSourcePropType) => {
    startScan(certificate, pet.species);
    router.push("/vaccines/scan");
  };

  const handlePhotoChange = async (nextPhoto: ImageSourcePropType) => {
    setPhoto(nextPhoto);

    // 写真は「保存する」で一緒に保存するので、ここで失敗することはない
    return null;
  };

  const handlePhotoDelete = async () => {
    setPhoto(null);

    return null;
  };

  const handleSave = (values: VaccineFormValues) => {
    return addVaccine(values, photo);
  };

  return (
    <VaccineForm
      defaultValues={createVaccineForm(pet.species, today)}
      header={<ScanCard onPick={handleScanPick} />}
      photoField={
        <CertificatePhotoField
          photo={photo === null ? null : { status: "ready", photo }}
          onChange={handlePhotoChange}
          onDelete={handlePhotoDelete}
        />
      }
      title={t("vaccine.logTitle")}
      onSave={handleSave}
    />
  );
};

export default NewVaccineScreen;

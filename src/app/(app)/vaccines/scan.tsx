import { Redirect, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { ErrorMessage } from "@/components/ui/error-message";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CameraDeniedDialog } from "@/components/vaccines/camera-denied-dialog";
import { CertificatePreview } from "@/components/vaccines/certificate-preview";
import { ScanNotice } from "@/components/vaccines/scan-notice";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { VaccinePetBar } from "@/components/vaccines/vaccine-pet-bar";
import { usePhotoPicker } from "@/hooks/use-photo-picker";
import { useSelectedPet } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { useRecordCreator } from "@/records/use-record-creator";
import { useCertificateScan } from "@/records/vaccines/certificate-scan-provider";
import {
  toVaccineFormFromReading,
  toVaccineRecord,
  type VaccineFormValues,
} from "@/records/vaccines/vaccine-form-schema";

const handleAdded = () => {
  // 「＋」から来たときは一覧が履歴になく、dismissTo だけだと記録の画面が残るので、先に1つ戻る
  if (router.canGoBack()) {
    router.back();
  }

  router.dismissTo("/vaccines");
};

/** 読み取り結果の確認（12c）。読み取った値は自動で保存せず、必ず確かめてもらう */
const VaccineScanScreen = () => {
  const { t } = useTranslation();
  const pet = useSelectedPet();
  const { vaccines } = useRecords();
  const { recordId, addRecord } = useRecordCreator(vaccines, handleAdded);
  const { scan, startScan } = useCertificateScan();

  const handlePick = (photo: ImageSourcePropType) => {
    startScan(photo, pet.species);
  };

  const { pickPhoto, isPicking, hasFailed, isCameraDenied, dismissCameraDenied } = usePhotoPicker(
    handlePick,
    "original",
  );

  // URL から直接開いたときは写真がないので、撮るところから始める
  if (scan === null) {
    return <Redirect href="/vaccines/new" />;
  }

  const readCount = Object.values(scan.reading ?? {}).filter((value) => {
    return value !== null;
  }).length;

  const handleRetakePress = () => {
    void pickPhoto("camera");
  };

  const handleDeniedClose = () => {
    dismissCameraDenied();
  };

  const handleSave = (values: VaccineFormValues) => {
    return addRecord(toVaccineRecord({ id: recordId, petId: pet.id, certificatePhoto: scan.photo }, values));
  };

  const scanHeader = (
    <>
      <CertificatePreview
        accessibilityLabel={`${t("vaccine.certificatePhoto")} ${t("vaccine.scan.retake")}`}
        actionLabel={t("vaccine.scan.retake")}
        className="h-37.5"
        isDisabled={isPicking}
        photo={scan.photo}
        onPress={handleRetakePress}
      />
      {hasFailed && <ErrorMessage message={t("error.load")} />}
      <ScanNotice count={readCount} status={scan.status} />
      <CameraDeniedDialog isVisible={isCameraDenied} onClose={handleDeniedClose} />
    </>
  );

  if (scan.status === "reading") {
    return (
      <Screen header={<ScreenHeader title={t("vaccine.scan.resultTitle")} />}>
        <VaccinePetBar pet={pet} />
        {scanHeader}
      </Screen>
    );
  }

  return (
    <VaccineForm
      // 撮り直したら、新しい結果で入力欄を作り直す
      key={scan.id}
      defaultValues={toVaccineFormFromReading(pet.species, scan.reading)}
      footer={<Paragraph text={t("vaccine.scan.aiNotice")} variant="note" />}
      header={scanHeader}
      reading={scan.reading}
      submitLabel={t("vaccine.scan.saveThis")}
      title={t("vaccine.scan.resultTitle")}
      onSave={handleSave}
    />
  );
};

export default VaccineScanScreen;

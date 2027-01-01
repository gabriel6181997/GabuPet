import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, Text, View } from "react-native";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CertificateActions } from "@/components/vaccines/certificate-actions";
import { ZoomablePhoto } from "@/components/vaccines/zoomable-photo";
import { useMountedRef } from "@/hooks/use-mounted-ref";
import { useFormatters } from "@/i18n/use-formatters";
import { type VaccineRecord } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordLabels } from "@/records/use-record-labels";
import { toDeleteErrorKey } from "@/supabase/request-error";
import { goBack } from "@/utils/go-back";

/** ワクチン接種証明書（13b）。病院やペットホテルでこの画面を見せる */
const CertificateScreen = () => {
  const { t } = useTranslation();
  const { vaccineId } = useLocalSearchParams<{ vaccineId: string }>();
  const { formatDate } = useFormatters();
  const { getVaccineLabel } = useRecordLabels();
  const { vaccines } = useRecords();
  const isMountedRef = useMountedRef();
  // 写真を消してから前の画面へ戻り終わるまでの間も、同じ内容を出しておく
  const [deletedRecord, setDeletedRecord] = useState<VaccineRecord | null>(null);
  const record =
    deletedRecord ??
    vaccines.items.find((other) => {
      return other.id === vaccineId;
    });

  if (!record?.certificatePhoto) {
    return (
      <RecordsGate kinds={["vaccines"]} screenTitle={t("vaccine.certificateTitle")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const date = formatDate(record.administeredOn);

  const handleReplace = (certificatePhoto: ImageSourcePropType) => {
    return vaccines.update({ ...record, certificatePhoto });
  };

  const handleDelete = async () => {
    setDeletedRecord(record);

    const errorKey = await vaccines.update({ ...record, certificatePhoto: null });

    if (errorKey !== null) {
      setDeletedRecord(null);
    } else if (isMountedRef.current) {
      goBack();
    }

    return toDeleteErrorKey(errorKey);
  };

  return (
    <Screen header={<ScreenHeader title={t("vaccine.certificateTitle")} />}>
      <View className="h-75 overflow-hidden rounded-[20px] bg-certificate">
        <ZoomablePhoto accessibilityLabel={t("vaccine.certificatePhoto")} photo={record.certificatePhoto} />
      </View>
      <View className="gap-1">
        <Text className="font-rounded-black text-base text-foreground">{getVaccineLabel(record.vaccineType)}</Text>
        <Text className="font-rounded-medium text-[13px] text-foreground-sub">
          {record.clinicName === null ? date : [date, record.clinicName].join(t("common.separator"))}
        </Text>
      </View>
      <Paragraph text={t("vaccine.certificateHelp")} variant="note" />
      <CertificateActions onDelete={handleDelete} onReplace={handleReplace} />
    </Screen>
  );
};

export default CertificateScreen;

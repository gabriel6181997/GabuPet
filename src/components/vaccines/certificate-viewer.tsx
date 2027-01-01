import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { ErrorState } from "@/components/ui/error-state";
import { ZoomablePhoto } from "@/components/vaccines/zoomable-photo";
import { useStoredPhoto } from "@/photos/use-stored-photo";
import { getCertificateLocation } from "@/records/vaccines/certificate-photos";

type CertificateViewerProps = { path: string };

/** 証明書の写真を大きく出す枠。読み込み中と、読み込めなかったときの表示も持つ */
export const CertificateViewer = (props: CertificateViewerProps) => {
  const { t } = useTranslation();
  const stored = useStoredPhoto(getCertificateLocation(props.path));

  const handleRetry = () => {
    if (stored.status === "offline" || stored.status === "failed") {
      stored.reload();
    }
  };

  return (
    <View
      className={`h-75 justify-center overflow-hidden rounded-[20px] ${stored.status === "ready" ? "bg-certificate" : "bg-surface-muted"}`}
    >
      {stored.status === "ready" && (
        <ZoomablePhoto accessibilityLabel={t("vaccine.certificatePhoto")} photo={stored.photo} />
      )}
      {stored.status === "loading" && <ActivityIndicator colorClassName="accent-vaccine" size="large" />}
      {(stored.status === "offline" || stored.status === "failed") && (
        <ErrorState kind={stored.status === "offline" ? "offline" : "load"} onRetry={handleRetry} />
      )}
    </View>
  );
};

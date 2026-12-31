import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, Pressable, Text } from "react-native";

import { Card } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Icon } from "@/components/ui/icon";
import { CertificateActions } from "@/components/vaccines/certificate-actions";
import { CertificatePreview } from "@/components/vaccines/certificate-preview";
import { PhotoSourceButtons } from "@/components/vaccines/photo-source-buttons";

type CertificatePhotoFieldProps = {
  photo: ImageSourcePropType | null;
  onChange: (photo: ImageSourcePropType | null) => void;
  /** 写真を大きく見る。まだ保存していない記録では渡さない */
  onZoom?: () => void;
};

/** 証明書の写真の欄。写真がないときは「写真を添付」を出す */
export const CertificatePhotoField = (props: CertificatePhotoFieldProps) => {
  const { t } = useTranslation();
  const [isAttaching, setIsAttaching] = useState(false);
  const isZoomable = props.onZoom !== undefined;

  const handleAttachPress = () => {
    setIsAttaching(!isAttaching);
  };

  const handlePick = (photo: ImageSourcePropType) => {
    setIsAttaching(false);
    props.onChange(photo);
  };

  const handleDelete = () => {
    props.onChange(null);
  };

  const handlePreviewPress = () => {
    props.onZoom?.();
  };

  if (props.photo === null) {
    return (
      <FormField label={t("vaccine.certificatePhotoOptional")}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isAttaching }}
          className="h-16 flex-row items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border bg-surface active:opacity-70"
          onPress={handleAttachPress}
        >
          <Icon name="camera" size={20} colorClassName="accent-foreground-sub" />
          <Text className="font-rounded-bold text-sm text-foreground-sub">{t("vaccine.attachPhoto")}</Text>
        </Pressable>
        {isAttaching && <PhotoSourceButtons onPick={handlePick} />}
      </FormField>
    );
  }

  return (
    <FormField label={t("vaccine.certificatePhoto")}>
      <Card className="gap-2.5 p-2.5">
        <CertificatePreview
          accessibilityLabel={isZoomable ? t("vaccine.certificatePhotoTap") : t("vaccine.certificatePhoto")}
          actionLabel={isZoomable ? t("vaccine.zoom") : undefined}
          className="h-30"
          isDisabled={!isZoomable}
          photo={props.photo}
          onPress={handlePreviewPress}
        />
        <CertificateActions onDelete={handleDelete} onReplace={handlePick} />
      </Card>
    </FormField>
  );
};

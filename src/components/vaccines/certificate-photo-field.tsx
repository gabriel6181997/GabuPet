import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text } from "react-native";

import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { FormField } from "@/components/ui/form-field";
import { Icon } from "@/components/ui/icon";
import { CertificateActions } from "@/components/vaccines/certificate-actions";
import { CertificatePreview } from "@/components/vaccines/certificate-preview";
import { PhotoSourceButtons } from "@/components/vaccines/photo-source-buttons";
import { type StoredPhoto } from "@/photos/use-stored-photo";
import { useInlineSave } from "@/records/use-inline-save";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type CertificatePhotoFieldProps = {
  /** 写真がない記録では null */
  photo: StoredPhoto | null;
  onChange: (photo: ImageSourcePropType) => Promise<SaveErrorKey | null>;
  onDelete: () => Promise<DeleteErrorKey | null>;
  /** 写真を大きく見る。まだ保存していない記録では渡さない */
  onZoom?: () => void;
};

/** 証明書の写真の欄。写真がないときは「写真を添付」を出す */
export const CertificatePhotoField = (props: CertificatePhotoFieldProps) => {
  const { t } = useTranslation();
  const [isAttaching, setIsAttaching] = useState(false);
  const { isSaving, errorKey, save } = useInlineSave();
  const isZoomable = props.onZoom !== undefined;

  const handleAttachPress = () => {
    setIsAttaching(!isAttaching);
  };

  const handleAttach = (photo: ImageSourcePropType) => {
    setIsAttaching(false);
    void save(() => {
      return props.onChange(photo);
    });
  };

  const handlePreviewPress = () => {
    props.onZoom?.();
  };

  if (props.photo === null) {
    return (
      <FormField label={t("vaccine.certificatePhotoOptional")}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isAttaching, disabled: isSaving, busy: isSaving }}
          className="h-16 flex-row items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border bg-surface active:opacity-70 disabled:opacity-50"
          disabled={isSaving}
          onPress={handleAttachPress}
        >
          {isSaving ? (
            <ActivityIndicator colorClassName="accent-foreground-sub" />
          ) : (
            <Icon name="camera" size={20} colorClassName="accent-foreground-sub" />
          )}
          <Text className="font-rounded-bold text-sm text-foreground-sub">{t("vaccine.attachPhoto")}</Text>
        </Pressable>
        {isAttaching && <PhotoSourceButtons onPick={handleAttach} />}
        {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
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
        <CertificateActions onDelete={props.onDelete} onReplace={props.onChange} />
      </Card>
    </FormField>
  );
};

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { PhotoSourceButtons } from "@/components/vaccines/photo-source-buttons";
import { useDeleteDialog } from "@/hooks/use-delete-dialog";
import { useInlineSave } from "@/records/use-inline-save";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type CertificateActionsProps = {
  onReplace: (photo: ImageSourcePropType) => Promise<SaveErrorKey | null>;
  onDelete: () => Promise<DeleteErrorKey | null>;
};

const buttonClassName =
  "min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border-[1.5px] border-border bg-surface px-2 active:opacity-70 disabled:opacity-50";

/** 証明書の写真の「差し替える」「写真を削除」。差し替えるを押すと、撮るか選ぶかのボタンを下に出す */
export const CertificateActions = (props: CertificateActionsProps) => {
  const { t } = useTranslation();
  const [isReplacing, setIsReplacing] = useState(false);
  const { isSaving, errorKey, save } = useInlineSave();
  const deleteDialog = useDeleteDialog(props.onDelete);

  const handleReplacePress = () => {
    setIsReplacing(!isReplacing);
  };

  const handlePick = (photo: ImageSourcePropType) => {
    setIsReplacing(false);
    void save(() => {
      return props.onReplace(photo);
    });
  };

  const handleDeletePress = () => {
    deleteDialog.open();
  };

  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2.5">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isReplacing, disabled: isSaving, busy: isSaving }}
          className={buttonClassName}
          disabled={isSaving}
          onPress={handleReplacePress}
        >
          {isSaving ? (
            <ActivityIndicator colorClassName="accent-foreground" size="small" />
          ) : (
            <Icon name="camera" size={18} colorClassName="accent-foreground" />
          )}
          <Text className="shrink font-rounded-bold text-sm text-foreground">{t("vaccine.replace")}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className={buttonClassName}
          disabled={isSaving}
          onPress={handleDeletePress}
        >
          <Icon name="trash" size={18} colorClassName="accent-danger" />
          <Text className="shrink font-rounded-bold text-sm text-danger">{t("vaccine.deletePhoto")}</Text>
        </Pressable>
      </View>
      {isReplacing && <PhotoSourceButtons onPick={handlePick} />}
      {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
      <ConfirmDialog
        {...deleteDialog.dialogProps}
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        title={t("vaccine.deletePhotoTitle")}
        tone="danger"
      />
    </View>
  );
};

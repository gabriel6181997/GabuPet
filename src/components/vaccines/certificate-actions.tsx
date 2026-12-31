import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { PhotoSourceButtons } from "@/components/vaccines/photo-source-buttons";

type CertificateActionsProps = {
  onReplace: (photo: ImageSourcePropType) => void;
  onDelete: () => void;
};

const buttonClassName =
  "min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border-[1.5px] border-border bg-surface px-2 active:opacity-70";

/** 証明書の写真の「差し替える」「写真を削除」。差し替えるを押すと、撮るか選ぶかのボタンを下に出す */
export const CertificateActions = (props: CertificateActionsProps) => {
  const { t } = useTranslation();
  const [isReplacing, setIsReplacing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleReplacePress = () => {
    setIsReplacing(!isReplacing);
  };

  const handlePick = (photo: ImageSourcePropType) => {
    setIsReplacing(false);
    props.onReplace(photo);
  };

  const handleDeletePress = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    setIsDeleteDialogOpen(false);
    props.onDelete();
  };

  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2.5">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isReplacing }}
          className={buttonClassName}
          onPress={handleReplacePress}
        >
          <Icon name="camera" size={18} colorClassName="accent-foreground" />
          <Text className="shrink font-rounded-bold text-sm text-foreground">{t("vaccine.replace")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" className={buttonClassName} onPress={handleDeletePress}>
          <Icon name="trash" size={18} colorClassName="accent-danger" />
          <Text className="shrink font-rounded-bold text-sm text-danger">{t("vaccine.deletePhoto")}</Text>
        </Pressable>
      </View>
      {isReplacing && <PhotoSourceButtons onPick={handlePick} />}
      <ConfirmDialog
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        isVisible={isDeleteDialogOpen}
        title={t("vaccine.deletePhotoTitle")}
        tone="danger"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </View>
  );
};

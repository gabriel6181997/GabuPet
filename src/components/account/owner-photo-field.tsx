import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { OwnerAvatar } from "@/components/account/owner-avatar";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { usePhotoPicker } from "@/photos/use-photo-picker";
import { type SaveErrorKey } from "@/supabase/request-error";

type OwnerPhotoFieldProps = {
  photo: ImageSourcePropType | null;
  /** 選んだ画像を保存する。失敗したら、画面に出す文のキーを返す */
  onSave: (photo: ImageSourcePropType) => Promise<SaveErrorKey | null>;
};

/** 飼い主のプロフィール画像。押すと、端末の写真から選び、すぐに保存する */
export const OwnerPhotoField = (props: OwnerPhotoFieldProps) => {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [errorKey, setErrorKey] = useState<SaveErrorKey | null>(null);

  const handlePick = async (photo: ImageSourcePropType) => {
    setIsSaving(true);
    setErrorKey(await props.onSave(photo));
    setIsSaving(false);
  };

  const { pickPhoto, isPicking, hasFailed } = usePhotoPicker(handlePick);
  const isBusy = isPicking || isSaving;

  const handlePress = () => {
    if (isSaving) {
      return;
    }

    setErrorKey(null);
    void pickPhoto();
  };

  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isBusy }}
        className="items-center gap-2 self-center active:opacity-70"
        hitSlop={16}
        onPress={handlePress}
      >
        <View>
          <OwnerAvatar photo={props.photo} size="large" />
          {isBusy ? (
            <View className="absolute inset-0 items-center justify-center rounded-full bg-overlay">
              <ActivityIndicator colorClassName="accent-white" />
            </View>
          ) : (
            <View className="absolute -right-0.5 -bottom-0.5 size-7.5 items-center justify-center rounded-full border-[3px] border-background bg-primary">
              <Icon name="camera" size={14} colorClassName="accent-white" />
            </View>
          )}
        </View>
        <Text className="font-rounded-bold text-[13px] text-primary">{t("account.changeProfilePhoto")}</Text>
      </Pressable>
      {hasFailed && <ErrorMessage message={t("error.load")} />}
      {errorKey && <ErrorMessage message={t(errorKey)} />}
    </View>
  );
};

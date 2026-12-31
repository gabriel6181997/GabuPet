import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { OwnerAvatar } from "@/components/account/owner-avatar";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { usePhotoPicker } from "@/hooks/use-photo-picker";

type OwnerPhotoFieldProps = {
  photo: ImageSourcePropType | null;
  onChange: (photo: ImageSourcePropType) => void;
};

/** 飼い主のプロフィール画像。押すと、端末の写真から選ぶ */
export const OwnerPhotoField = (props: OwnerPhotoFieldProps) => {
  const { t } = useTranslation();
  const { pickPhoto, isPicking, hasFailed } = usePhotoPicker(props.onChange);

  const handlePress = () => {
    void pickPhoto();
  };

  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isPicking }}
        className="items-center gap-2 self-center active:opacity-70"
        hitSlop={16}
        onPress={handlePress}
      >
        <View>
          <OwnerAvatar photo={props.photo} size="large" />
          {isPicking ? (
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
    </View>
  );
};

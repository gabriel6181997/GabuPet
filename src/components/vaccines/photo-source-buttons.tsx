import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { CameraDeniedDialog } from "@/components/vaccines/camera-denied-dialog";
import { usePhotoPicker } from "@/photos/use-photo-picker";

type PhotoSourceButtonsProps = { onPick: (photo: ImageSourcePropType) => void };

const buttonClassName =
  "min-h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-vaccine px-2 py-1.5 active:opacity-80 disabled:opacity-50";

/** 証明書の写真を「撮影する」「写真から選ぶ」 */
export const PhotoSourceButtons = (props: PhotoSourceButtonsProps) => {
  const { t } = useTranslation();
  const { pickPhoto, isPicking, hasFailed, isCameraDenied, dismissCameraDenied } = usePhotoPicker(
    props.onPick,
    "certificate",
  );

  const handleTakePress = () => {
    void pickPhoto("camera");
  };

  const handleChoosePress = () => {
    void pickPhoto("library");
  };

  const handleDeniedClose = () => {
    dismissCameraDenied();
  };

  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        <Pressable
          accessibilityLabel={t("vaccine.scan.takePhoto")}
          accessibilityRole="button"
          accessibilityState={{ busy: isPicking }}
          className={`${buttonClassName} bg-vaccine`}
          disabled={isPicking}
          onPress={handleTakePress}
        >
          {isPicking ? (
            <ActivityIndicator colorClassName="accent-white" />
          ) : (
            <>
              <Icon name="camera" size={18} colorClassName="accent-white" />
              <Text className="shrink font-rounded-bold text-sm text-white">{t("vaccine.scan.takePhoto")}</Text>
            </>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className={`${buttonClassName} bg-surface`}
          disabled={isPicking}
          onPress={handleChoosePress}
        >
          <Icon name="document" size={18} colorClassName="accent-vaccine" />
          <Text className="shrink text-center font-rounded-bold text-sm text-vaccine">
            {t("vaccine.scan.choosePhoto")}
          </Text>
        </Pressable>
      </View>
      {hasFailed && <ErrorMessage message={t("error.load")} />}
      <CameraDeniedDialog isVisible={isCameraDenied} onClose={handleDeniedClose} />
    </View>
  );
};

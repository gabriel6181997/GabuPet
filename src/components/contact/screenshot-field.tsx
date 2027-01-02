import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { ErrorMessage } from "@/components/ui/error-message";
import { FormField } from "@/components/ui/form-field";
import { Icon } from "@/components/ui/icon";
import { MAX_SCREENSHOTS } from "@/contact/contact-form-schema";
import { usePhotoPicker } from "@/photos/use-photo-picker";

type ScreenshotFieldProps = {
  photos: readonly ImageSourcePropType[];
  onChange: (photos: readonly ImageSourcePropType[]) => void;
};

/** お問い合わせに添えるスクリーンショット。3枚まで */
export const ScreenshotField = (props: ScreenshotFieldProps) => {
  const { t } = useTranslation();

  const handlePick = (photo: ImageSourcePropType) => {
    props.onChange([...props.photos, photo]);
  };

  const { pickPhoto, isPicking, hasFailed } = usePhotoPicker(handlePick, "original");

  const handleAddPress = () => {
    void pickPhoto();
  };

  return (
    <FormField label={t("contact.screenshots", { max: MAX_SCREENSHOTS })}>
      <View className="flex-row gap-3 pt-2">
        {props.photos.map((photo, index) => {
          const handleRemovePress = () => {
            props.onChange(
              props.photos.filter((other) => {
                return other !== photo;
              }),
            );
          };

          return (
            <View key={index} className="h-24 w-19">
              <Image
                accessible={false}
                className="size-full rounded-xl border-[1.5px] border-border bg-surface"
                resizeMode="cover"
                source={photo}
              />
              <Pressable
                accessibilityLabel={t("contact.removePhoto")}
                accessibilityRole="button"
                className="absolute -top-2 -right-2 size-6 items-center justify-center rounded-full bg-foreground active:opacity-70"
                hitSlop={8}
                onPress={handleRemovePress}
              >
                <Icon name="close" size={13} colorClassName="accent-white" />
              </Pressable>
            </View>
          );
        })}
        {props.photos.length < MAX_SCREENSHOTS && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: isPicking }}
            className="h-24 w-19 items-center justify-center gap-1 rounded-xl border-[1.5px] border-dashed border-border bg-surface active:bg-surface-muted"
            onPress={handleAddPress}
          >
            {isPicking ? (
              <ActivityIndicator colorClassName="accent-foreground-sub" />
            ) : (
              <>
                <Icon name="camera" size={20} colorClassName="accent-foreground-sub" />
                <Text className="font-rounded-bold text-[11px] text-foreground-sub">{t("common.add")}</Text>
              </>
            )}
          </Pressable>
        )}
      </View>
      {hasFailed && <ErrorMessage message={t("error.load")} />}
    </FormField>
  );
};

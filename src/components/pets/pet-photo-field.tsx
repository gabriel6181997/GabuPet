import { type Control, useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { type Species } from "@/pets/pet";
import { type PetFormInput, type PetFormValues } from "@/pets/pet-form-schema";
import { usePhotoPicker } from "@/photos/use-photo-picker";

type PetPhotoFieldProps = {
  control: Control<PetFormInput, unknown, PetFormValues>;
  species: Species;
};

/** ペットの写真。押すと、端末の写真から選ぶ */
export const PetPhotoField = (props: PetPhotoFieldProps) => {
  const { t } = useTranslation();
  const { field } = useController({ control: props.control, name: "photo" });

  const handlePick = (photo: ImageSourcePropType) => {
    field.onChange(photo);
  };

  const { pickPhoto, isPicking, hasFailed } = usePhotoPicker(handlePick);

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
        {field.value ? (
          <View>
            <PetAvatar pet={{ species: props.species, photo: field.value }} size="large" />
            {isPicking && (
              <View className="absolute inset-0 items-center justify-center rounded-full bg-overlay">
                <ActivityIndicator colorClassName="accent-white" />
              </View>
            )}
          </View>
        ) : (
          <View className="size-22 items-center justify-center rounded-full bg-primary-soft">
            {isPicking ? (
              <ActivityIndicator colorClassName="accent-accent" />
            ) : (
              <Icon name="camera" size={30} colorClassName="accent-accent" />
            )}
          </View>
        )}
        <Text className="font-rounded-bold text-xs text-primary">
          {field.value ? t("petForm.changePhoto") : t("petForm.addPhoto")}
        </Text>
      </Pressable>
      {hasFailed && <ErrorMessage message={t("error.load")} />}
    </View>
  );
};

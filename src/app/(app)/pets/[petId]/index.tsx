import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { PetAvatar } from "@/components/pets/pet-avatar";
import { PetDetails } from "@/components/pets/pet-details";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { NotFound } from "@/components/ui/not-found";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type Pet } from "@/pets/pet";
import { usePets } from "@/pets/pet-provider";
import { useDeletePet } from "@/pets/use-delete-pet";

const PetProfileScreen = () => {
  const { t } = useTranslation();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { pets } = usePets();
  const deletePet = useDeletePet();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  // 削除してからホームへ移り終わるまでの間も、同じ内容を出しておく
  const [deletedPet, setDeletedPet] = useState<Pet | null>(null);
  const pet =
    pets.find((other) => {
      return other.id === petId;
    }) ?? deletedPet;

  if (!pet) {
    return <NotFound />;
  }

  const handleEditPress = () => {
    router.push({ pathname: "/pets/[petId]/edit", params: { petId: pet.id } });
  };

  const handleDeletePress = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    setIsDeleteDialogOpen(false);
    setDeletedPet(pet);
    deletePet(pet.id);
  };

  return (
    <>
      <Screen
        header={
          <ScreenHeader
            actionLabel={t("common.edit")}
            title={t("petForm.profileTitle")}
            onActionPress={handleEditPress}
          />
        }
      >
        <View className="items-center gap-3">
          <PetAvatar pet={pet} size="xlarge" />
          <Text className="text-center font-rounded-black text-2xl text-foreground">{pet.name}</Text>
        </View>
        <PetDetails pet={pet} />
        <Pressable
          accessibilityRole="button"
          className="min-h-11 flex-row items-center justify-center gap-1.5 self-center px-3 active:opacity-60"
          onPress={handleDeletePress}
        >
          <Icon name="trash" size={18} colorClassName="accent-danger" />
          <Text className="font-rounded-bold text-sm text-danger">{t("petForm.deletePet")}</Text>
        </Pressable>
      </Screen>
      <ConfirmDialog
        body={t("dialog.deletePetBody", { name: pet.name })}
        confirmLabel={t("common.delete")}
        isVisible={isDeleteDialogOpen}
        title={t("dialog.deletePetTitle", { name: pet.name })}
        tone="danger"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
};

export default PetProfileScreen;

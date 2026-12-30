import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { PetOption } from "@/components/pets/pet-option";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { usePets } from "@/pets/pet-provider";
import { goBack } from "@/utils/go-back";

const PetSwitchScreen = () => {
  const { t } = useTranslation();
  const { pets, selectedPet, selectPet } = usePets();

  const handleSelect = (petId: string) => {
    selectPet(petId);
    goBack();
  };

  const handleAddPress = () => {
    router.replace("/pets/new");
  };

  return (
    <Sheet title={t("pet.switchPet")}>
      <View accessibilityLabel={t("pet.switchPet")} accessibilityRole="radiogroup" className="gap-3.5">
        {pets.map((pet) => {
          return <PetOption key={pet.id} isSelected={pet.id === selectedPet?.id} pet={pet} onSelect={handleSelect} />;
        })}
      </View>
      <Button icon="plus" label={t("pet.addPet")} size="medium" variant="dashed" onPress={handleAddPress} />
    </Sheet>
  );
};

export default PetSwitchScreen;

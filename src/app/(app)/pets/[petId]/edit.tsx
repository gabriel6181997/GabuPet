import { useLocalSearchParams } from "expo-router";

import { PetEditForm } from "@/components/pets/pet-edit-form";
import { NotFound } from "@/components/ui/not-found";
import { type Pet } from "@/pets/pet";
import { usePets } from "@/pets/pet-provider";
import { goBack } from "@/utils/go-back";

const PetEditScreen = () => {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { pets, updatePet } = usePets();
  const pet = pets.find((other) => {
    return other.id === petId;
  });

  if (!pet) {
    return <NotFound />;
  }

  const handleSave = (nextPet: Pet) => {
    updatePet(nextPet);
    goBack();
  };

  return <PetEditForm key={pet.id} pet={pet} onSave={handleSave} />;
};

export default PetEditScreen;

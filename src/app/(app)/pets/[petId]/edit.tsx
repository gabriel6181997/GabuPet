import { useLocalSearchParams } from "expo-router";

import { PetEditForm } from "@/components/pets/pet-edit-form";
import { NotFound } from "@/components/ui/not-found";
import { useFocusedRef } from "@/hooks/use-focused-ref";
import { usePets } from "@/pets/pet-provider";
import { goBack } from "@/utils/go-back";

const PetEditScreen = () => {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { pets } = usePets();
  const isFocusedRef = useFocusedRef();
  const pet = pets.find((other) => {
    return other.id === petId;
  });

  if (!pet) {
    return <NotFound />;
  }

  const handleSaved = () => {
    if (isFocusedRef.current) {
      goBack();
    }
  };

  return <PetEditForm key={pet.id} pet={pet} onSaved={handleSaved} />;
};

export default PetEditScreen;

import { router } from "expo-router";

import { PetRegistration } from "@/components/pets/pet-registration";
import { useFocusedRef } from "@/hooks/use-focused-ref";

const PetsNewScreen = () => {
  const isFocusedRef = useFocusedRef();

  const handleRegistered = () => {
    if (isFocusedRef.current) {
      router.dismissTo("/");
    }
  };

  return <PetRegistration onRegistered={handleRegistered} />;
};

export default PetsNewScreen;

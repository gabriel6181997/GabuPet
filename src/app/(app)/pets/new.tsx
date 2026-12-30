import { router } from "expo-router";

import { PetRegistration } from "@/components/pets/pet-registration";

const PetsNewScreen = () => {
  const handleRegistered = () => {
    router.dismissTo("/");
  };

  return <PetRegistration onRegistered={handleRegistered} />;
};

export default PetsNewScreen;

import { createContext, type PropsWithChildren, use } from "react";

import { useStoredValue } from "@/hooks/use-stored-value";
import { samplePets } from "@/sample-data/pets";

import { type Pet } from "./pet";

type PetContextValue = {
  pets: readonly Pet[];
  selectedPet: Pet;
  selectPet: (petId: string) => void;
};

const PetContext = createContext<PetContextValue | null>(null);

// 前に選んだペットがもういないときは、最初のペットに戻す
const isPetId = (stored: string): stored is string => {
  return samplePets.some((pet) => {
    return pet.id === stored;
  });
};

/** 選んでいるペットを持つ。最後に選んだペットを端末に保存し、次に開いたときもそのペットを出す */
export const PetProvider = (props: PropsWithChildren) => {
  const {
    value: selectedPetId,
    setValue: selectPet,
    isLoaded,
  } = useStoredValue("selectedPetId", samplePets[0].id, isPetId);
  const selectedPet =
    samplePets.find((pet) => {
      return pet.id === selectedPetId;
    }) ?? samplePets[0];

  if (!isLoaded) {
    return null;
  }

  return <PetContext value={{ pets: samplePets, selectedPet, selectPet }}>{props.children}</PetContext>;
};

export const usePets = () => {
  const context = use(PetContext);

  if (!context) {
    throw new Error("usePets は PetProvider の中で使ってください");
  }

  return context;
};

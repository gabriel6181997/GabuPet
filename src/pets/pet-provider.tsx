import { createContext, type PropsWithChildren, use, useState } from "react";

import { useStoredValue } from "@/hooks/use-stored-value";

import { type Pet } from "./pet";

type PetContextValue = {
  pets: readonly Pet[];
  /** ペットを登録する前は null */
  selectedPet: Pet | null;
  selectPet: (petId: string) => void;
  setPets: (pets: readonly Pet[]) => void;
  /** 登録したペットを、そのまま選んだ状態にする */
  addPet: (pet: Pet) => void;
  updatePet: (pet: Pet) => void;
  removePet: (petId: string) => void;
};

const PetContext = createContext<PetContextValue | null>(null);

// ペットがもういないかどうかは、下の find で確かめる
const isPetId = (stored: string): stored is string => {
  return stored !== "";
};

/**
 * 登録したペットと、選んでいるペットを持つ。最後に選んだペットを端末に保存し、次に開いたときもそのペットを出す。
 * ペットの情報は Supabase につなぐまでの仮の状態で、アプリを開き直すと消える
 */
export const PetProvider = (props: PropsWithChildren) => {
  const [pets, setPets] = useState<readonly Pet[]>([]);
  const { value: selectedPetId, setValue: selectPet, isLoaded } = useStoredValue("selectedPetId", "", isPetId);
  // 前に選んだペットがもういないときは、最初のペットに戻す
  const selectedPet =
    pets.find((pet) => {
      return pet.id === selectedPetId;
    }) ??
    pets.at(0) ??
    null;

  const addPet = (pet: Pet) => {
    setPets([...pets, pet]);
    selectPet(pet.id);
  };

  const updatePet = (nextPet: Pet) => {
    setPets(
      pets.map((pet) => {
        return pet.id === nextPet.id ? nextPet : pet;
      }),
    );
  };

  const removePet = (petId: string) => {
    setPets(
      pets.filter((pet) => {
        return pet.id !== petId;
      }),
    );
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <PetContext value={{ pets, selectedPet, selectPet, setPets, addPet, updatePet, removePet }}>
      {props.children}
    </PetContext>
  );
};

export const usePets = () => {
  const context = use(PetContext);

  if (!context) {
    throw new Error("usePets は PetProvider の中で使ってください");
  }

  return context;
};

/** 選んでいるペット。(app) の画面は、ペットが1匹もいないと開かないので、必ずある */
export const useSelectedPet = () => {
  const { selectedPet } = usePets();

  if (!selectedPet) {
    throw new Error("useSelectedPet は、ペットを登録したあとの画面で使ってください");
  }

  return selectedPet;
};

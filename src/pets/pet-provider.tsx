import { createContext, type PropsWithChildren, use, useEffect, useState } from "react";

import { useStoredValue } from "@/hooks/use-stored-value";

import { type Pet } from "./pet";
import { removeStoredPets, storePets } from "./pets-storage";

type PetContextValue = {
  pets: readonly Pet[];
  /** ペットを登録する前は null */
  selectedPet: Pet | null;
  selectPet: (petId: string) => void;
  /** ログインした人のペットを入れる。まだつないでいない LINE・Apple・Google では、userId は null */
  openPets: (userId: string | null, pets: readonly Pet[]) => void;
  /** ログアウトしたとき。端末に残した写しも消す */
  clearPets: () => void;
  // 下の3つは、保存している間にログアウトしていたら、何もしない
  /** 登録したペットを、そのまま選んだ状態にする */
  addPet: (userId: string | null, pet: Pet) => void;
  updatePet: (userId: string | null, petId: string, values: Partial<Pet>) => void;
  removePet: (userId: string | null, petId: string) => void;
};

/** だれのペットかも一緒に持つ。保存が終わる前にログアウトした人のペットを、次の人に見せないため */
type OwnedPets = {
  userId: string | null;
  items: readonly Pet[];
};

const noPets: OwnedPets = { userId: null, items: [] };

const PetContext = createContext<PetContextValue | null>(null);

// ペットがもういないかどうかは、下の find で確かめる
const isPetId = (stored: string): stored is string => {
  return stored !== "";
};

/** 登録したペットと、選んでいるペットを持つ。最後に選んだペットを端末に保存し、次に開いたときもそのペットを出す */
export const PetProvider = (props: PropsWithChildren) => {
  const [ownedPets, setOwnedPets] = useState(noPets);
  const { value: selectedPetId, setValue: selectPet, isLoaded } = useStoredValue("selectedPetId", "", isPetId);
  const pets = ownedPets.items;
  // 前に選んだペットがもういないときは、最初のペットに戻す
  const selectedPet =
    pets.find((pet) => {
      return pet.id === selectedPetId;
    }) ??
    pets.at(0) ??
    null;

  // 次に開いたとき、電波がなくても始められるようにする
  useEffect(() => {
    if (ownedPets.userId !== null) {
      void storePets(ownedPets.userId, ownedPets.items);
    }
  }, [ownedPets]);

  const openPets = (userId: string | null, items: readonly Pet[]) => {
    setOwnedPets({ userId, items });
  };

  const clearPets = () => {
    setOwnedPets(noPets);
    void removeStoredPets();
  };

  const changePets = (userId: string | null, change: (items: readonly Pet[]) => readonly Pet[]) => {
    setOwnedPets((current) => {
      return current.userId === userId ? { userId, items: change(current.items) } : current;
    });
  };

  const removePet = (userId: string | null, petId: string) => {
    changePets(userId, (items) => {
      return items.filter((item) => {
        return item.id !== petId;
      });
    });
  };

  const addPet = (userId: string | null, pet: Pet) => {
    // サーバーから読み直したペットに、もう入っていることがある
    removePet(userId, pet.id);
    changePets(userId, (items) => {
      return [...items, pet];
    });
    selectPet(pet.id);
  };

  const updatePet = (userId: string | null, petId: string, values: Partial<Pet>) => {
    changePets(userId, (items) => {
      return items.map((item) => {
        return item.id === petId ? { ...item, ...values } : item;
      });
    });
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <PetContext value={{ pets, selectedPet, selectPet, openPets, clearPets, addPet, updatePet, removePet }}>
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

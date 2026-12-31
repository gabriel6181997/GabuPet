import { router } from "expo-router";

import { useRecords } from "@/records/records-provider";
import { useSession } from "@/session/session-provider";

import { usePets } from "./pet-provider";

/** ペットを削除して、ほかのペットのホームへ移る。最後の1匹だったときは、ペットの登録へ移る */
export const useDeletePet = () => {
  const { pets, removePet } = usePets();
  const { removePetRecords } = useRecords();
  const { restartOnboarding } = useSession();

  return (petId: string) => {
    const isLastPet = pets.length === 1;

    if (isLastPet) {
      restartOnboarding();
    } else {
      router.dismissTo("/");
    }

    removePet(petId);
    removePetRecords(petId);
  };
};

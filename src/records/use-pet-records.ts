import { useSelectedPet } from "@/pets/pet-provider";

import { type AllRecords, type PetRecord } from "./models";
import { useRecords } from "./records-provider";

/** 選んでいるペットの、すべての種類の記録 */
export const usePetRecords = (): AllRecords => {
  const pet = useSelectedPet();
  const { weights, groomings, preventives, treatments, vaccines } = useRecords();

  const pick = <T extends PetRecord>(items: readonly T[]) => {
    return items.filter((record) => {
      return record.petId === pet.id;
    });
  };

  return {
    weights: pick(weights.items),
    groomings: pick(groomings.items),
    preventives: pick(preventives.items),
    treatments: pick(treatments.items),
    vaccines: pick(vaccines.items),
  };
};

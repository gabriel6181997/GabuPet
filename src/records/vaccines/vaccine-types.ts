import { type Species } from "@/pets/pet";

import { type VaccineType } from "../types";

export type CombinationType = Exclude<VaccineType, "rabies">;

/** 日本で打てる混合ワクチン */
const combinationTypes = {
  cat: ["combo_3", "combo_4", "combo_5", "combo_7"],
  dog: ["combo_5", "combo_6", "combo_7", "combo_8", "combo_10"],
} as const satisfies Record<Species, readonly CombinationType[]>;

export const getCombinationCount = (type: CombinationType) => {
  return Number(type.replace("combo_", ""));
};

/** 選べる混合ワクチン。ペットの種類を変える前の記録を編集するときは、その種類も残す */
export const getCombinationOptions = (species: Species, current: CombinationType | null) => {
  const options: readonly CombinationType[] = combinationTypes[species];

  if (current === null || options.includes(current)) {
    return options;
  }

  return [...options, current].sort((a, b) => {
    return getCombinationCount(a) - getCombinationCount(b);
  });
};

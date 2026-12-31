import AsyncStorage from "@react-native-async-storage/async-storage";

import { type Pet } from "./pet";

const petsKey = "pets";

/** 端末に残す、ペットの写し。電波がなくても、アプリをすぐ開けるようにする */
type StoredPets = {
  userId: string;
  pets: readonly Pet[];
};

export const storePets = async (userId: string, pets: readonly Pet[]) => {
  const stored: StoredPets = { userId, pets };

  // 残せなくても、次に開いたときにサーバーから読む
  await AsyncStorage.setItem(petsKey, JSON.stringify(stored)).catch((error: unknown) => {
    console.warn("ペットを端末に保存できませんでした", error);
  });
};

/** 写しがないときと、ほかの人の写しのときは null */
export const loadStoredPets = async (userId: string): Promise<readonly Pet[] | null> => {
  try {
    const text = await AsyncStorage.getItem(petsKey);
    const stored = text === null ? null : (JSON.parse(text) as StoredPets);

    return stored?.userId === userId ? stored.pets : null;
  } catch {
    return null;
  }
};

export const removeStoredPets = async () => {
  await AsyncStorage.removeItem(petsKey).catch((error: unknown) => {
    console.warn("端末に残したペットを消せませんでした", error);
  });
};

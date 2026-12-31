import AsyncStorage from "@react-native-async-storage/async-storage";

import { getMissingConsents, legalVersions } from "@/legal/legal-versions";
import { getPhotoUri } from "@/photos/save-photo";

import { type Owner } from "./session-provider";

const ownerKey = "owner";

/** 端末に残す、飼い主の写し。電波がなくても、アプリをすぐ開けるようにする */
type StoredOwner = {
  userId: string;
  name: string;
  photoUri: string | null;
  updatedAt: string | null;
  /** 同意した規約の版 */
  versions: typeof legalVersions;
};

/** 今の版の規約に同意している人の写しだけを残す */
export const storeOwner = async (userId: string, owner: Owner) => {
  const stored: StoredOwner = {
    userId,
    name: owner.name,
    photoUri: getPhotoUri(owner.photo),
    updatedAt: owner.updatedAt,
    versions: legalVersions,
  };

  // 残せなくても、次に開いたときにサーバーから読む
  await AsyncStorage.setItem(ownerKey, JSON.stringify(stored)).catch((error: unknown) => {
    console.warn("飼い主を端末に保存できませんでした", error);
  });
};

/** 写しがないときと、規約の版が上がっていて使えないときは null。サーバーで確かめる */
export const loadStoredOwner = async (userId: string): Promise<Owner | null> => {
  try {
    const text = await AsyncStorage.getItem(ownerKey);
    const stored = text === null ? null : (JSON.parse(text) as StoredOwner);

    if (stored?.userId !== userId) {
      return null;
    }

    const consents = Object.entries(stored.versions).map(([document, version]) => {
      return { document, version };
    });

    if (getMissingConsents(consents).length > 0) {
      return null;
    }

    return {
      name: stored.name,
      photo: stored.photoUri === null ? null : { uri: stored.photoUri },
      updatedAt: stored.updatedAt,
    };
  } catch {
    return null;
  }
};

export const removeStoredOwner = async () => {
  await AsyncStorage.removeItem(ownerKey).catch((error: unknown) => {
    console.warn("端末に残した飼い主を消せませんでした", error);
  });
};

// 人ごとに分けて残す。名前などは入らないので、ログアウトしても消さず、ログインし直したときに聞き直さない
const getNotificationsKey = (userId: string) => {
  return `hasAnsweredNotifications:${userId}`;
};

/** 通知の画面で「許可する」か「あとで」を押したことを、端末に残す */
export const storeNotificationsAnswer = async (userId: string) => {
  await AsyncStorage.setItem(getNotificationsKey(userId), "true").catch((error: unknown) => {
    console.warn("通知の許可に答えたことを端末に保存できませんでした", error);
  });
};

export const loadNotificationsAnswer = async (userId: string) => {
  const stored = await AsyncStorage.getItem(getNotificationsKey(userId)).catch(() => {
    return null;
  });

  return stored !== null;
};

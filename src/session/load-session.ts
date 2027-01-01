import { type User } from "@supabase/supabase-js";

import { fetchMissingConsents } from "@/legal/consent-api";
import { type Pet } from "@/pets/pet";
import { fetchPets } from "@/pets/pets-api";
import { loadStoredPets } from "@/pets/pets-storage";

import { getFullName } from "./full-name-api";
import { fetchOwner } from "./profile-api";
import { type Account, type Owner, type Session } from "./session-provider";
import { loadNotificationsAnswer, loadStoredOwner } from "./session-storage";

/** ログインした人の状態と、その人のペット */
export type SessionData = {
  session: Session;
  pets: readonly Pet[];
};

/** ログインに使ったアカウント。Apple からは画像を受け取れない */
const toAccount = (user: User): Account => {
  const isAppleLinked = user.app_metadata.providers?.includes("apple") ?? false;

  return {
    userId: user.id,
    // 最初に登録したときの方法。あとから別の方法を足しても変わらない
    provider: user.app_metadata.provider === "apple" ? "apple" : "email",
    email: user.email ?? null,
    linkedProviders: isAppleLinked ? ["apple"] : [],
    name: getFullName(user),
    photo: null,
  };
};

const createSessionData = async (
  user: User,
  owner: Owner | null,
  pets: readonly Pet[],
  hasConsent: boolean,
): Promise<SessionData> => {
  const hasAnsweredNotifications = await loadNotificationsAnswer(user.id);

  return {
    session: {
      account: toAccount(user),
      owner,
      hasConsent,
      hasAnsweredNotifications,
      // 通知の許可に答えたことは端末にしか残らないので、機種を変えた人にはもう一度聞く
      isOnboarding: owner === null || pets.length === 0 || !hasAnsweredNotifications,
    },
    pets,
  };
};

/**
 * どこから始めるかを、端末に残した写しから決める。写しがないときは null。
 * ペットがいないときも、ほかの端末で登録したかもしれないので、サーバーで確かめる
 */
export const loadStoredSession = async (user: User) => {
  const [owner, pets] = await Promise.all([loadStoredOwner(user.id), loadStoredPets(user.id)]);

  if (owner === null || pets === null || pets.length === 0) {
    return null;
  }

  return createSessionData(user, owner, pets, true);
};

/** どこから始めるかを、サーバーの記録から決める */
export const fetchSession = async (user: User) => {
  const [owner, pets, missingConsents] = await Promise.all([
    fetchOwner(user.id, null),
    fetchPets([]),
    fetchMissingConsents(user.id),
  ]);

  return createSessionData(user, owner, pets, missingConsents.length === 0);
};

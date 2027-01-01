import { type User } from "@supabase/supabase-js";

import { fetchMissingConsents } from "@/legal/consent-api";
import { type Pet } from "@/pets/pet";
import { fetchPets } from "@/pets/pets-api";
import { loadStoredPets } from "@/pets/pets-storage";

import { getFullName, getHasPassword, getPhotoUrl } from "./account-metadata-api";
import { authProviders, socialProviders } from "./auth-providers";
import { fetchOwner } from "./profile-api";
import { type Account, type Owner, type Session } from "./session-provider";
import { loadNotificationsAnswer, loadStoredOwner } from "./session-storage";

/** ログインした人の状態と、その人のペット */
export type SessionData = {
  session: Session;
  pets: readonly Pet[];
};

/** 連携した Google のアドレス。LINE の人が Google を連携しても、Supabase は利用者のメールアドレスに入れない */
const getGoogleEmail = (user: User) => {
  const identity = user.identities?.find((item) => {
    return item.provider === authProviders.google;
  });
  const email: unknown = identity?.identity_data?.email;

  return typeof email === "string" && email !== "" ? email.toLowerCase() : null;
};

/** ログインに使ったアカウントを、アプリで使う形にする */
export const toAccount = (user: User): Account => {
  const { provider, providers } = user.app_metadata;
  const photoUrl = getPhotoUrl(user);

  return {
    userId: user.id,
    // 最初に登録したときの方法。あとから別の方法を足しても変わらない
    provider:
      socialProviders.find((item) => {
        return authProviders[item] === provider;
      }) ?? "email",
    // LINE の人は、空の文字になっている
    email: user.email ? user.email : null,
    suggestedEmail: user.email ? null : getGoogleEmail(user),
    linkedProviders: socialProviders.filter((item) => {
      return providers?.includes(authProviders[item]) ?? false;
    }),
    hasPassword: getHasPassword(user),
    name: getFullName(user),
    photo: photoUrl === null ? null : { uri: photoUrl },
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

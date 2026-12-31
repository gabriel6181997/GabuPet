import { type User } from "@supabase/supabase-js";

import { fetchMissingConsents } from "@/legal/consent-api";

import { fetchOwner } from "./profile-api";
import { type Account, type Owner, type Session } from "./session-provider";
import { loadNotificationsAnswer, loadStoredOwner } from "./session-storage";

const toEmailAccount = (user: User): Account => {
  return { userId: user.id, provider: "email", email: user.email ?? null, linkedProviders: [], name: "", photo: null };
};

const createSession = async (user: User, owner: Owner | null, hasConsent: boolean): Promise<Session> => {
  const hasAnsweredNotifications = await loadNotificationsAnswer(user.id);

  return {
    account: toEmailAccount(user),
    owner,
    hasConsent,
    hasAnsweredNotifications,
    isOnboarding: owner === null || !hasAnsweredNotifications,
  };
};

/** どこから始めるかを、端末に残した写しから決める。写しがないときは null */
export const loadStoredSession = async (user: User) => {
  const owner = await loadStoredOwner(user.id);

  return owner && createSession(user, owner, true);
};

/** どこから始めるかを、サーバーの記録から決める */
export const fetchSession = async (user: User) => {
  const [owner, missingConsents] = await Promise.all([fetchOwner(user.id, null), fetchMissingConsents(user.id)]);

  return createSession(user, owner, missingConsents.length === 0);
};

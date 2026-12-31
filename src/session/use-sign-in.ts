import { type User } from "@supabase/supabase-js";

import { recordConsent } from "@/legal/consent-api";
import { usePets } from "@/pets/pet-provider";
import { emptyRecords } from "@/records/empty-records";
import { useRecords } from "@/records/records-provider";
import { sampleAccounts } from "@/sample-data/account";
import { isOfflineError } from "@/supabase/request-error";

import { type AuthErrorKey } from "./auth-error";
import { fetchSession, type SessionData } from "./load-session";
import { type SocialProvider, useSession } from "./session-provider";

/** ログインした人を、続きの画面から始める */
export const useSignIn = () => {
  const { hasAgreed, openSession } = useSession();
  const { openPets } = usePets();
  const { setRecords } = useRecords();

  // 記録は、まだつないでいない。アプリの中だけで持つので、空から始める
  const start = (data: SessionData) => {
    openPets(data.session.account.userId, data.pets);
    setRecords(emptyRecords);
    openSession(data.session);
  };

  // LINE・Apple・Google は、まだつないでいない。はじめての人としてログインしたことにして進む
  const signUp = (provider: SocialProvider) => {
    start({
      session: {
        account: sampleAccounts[provider],
        owner: null,
        hasConsent: true,
        hasAnsweredNotifications: false,
        isOnboarding: true,
      },
      pets: [],
    });
  };

  /** ログインの画面から来た人を始める。うまくいけば null、失敗したら画面に出す文のキーを返す */
  const startSession = async (user: User): Promise<AuthErrorKey | null> => {
    try {
      // ログイン画面でチェックを入れた人だけ。URL などから直接来た人には、再同意の画面（36）で聞く
      if (hasAgreed) {
        await recordConsent(user.id);
      }

      start(await fetchSession(user));

      return null;
    } catch (error) {
      console.warn("ログインした人のデータを読み込めませんでした", error);

      return isOfflineError(error) ? "error.offline" : "error.signIn";
    }
  };

  return { signUp, startSession, start };
};

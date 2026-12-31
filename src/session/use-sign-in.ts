import { type User } from "@supabase/supabase-js";

import { recordConsent } from "@/legal/consent-api";
import { usePets } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { sampleAccounts } from "@/sample-data/account";
import { samplePets } from "@/sample-data/pets";
import { emptyRecords, sampleRecords } from "@/sample-data/records";
import { isOfflineError } from "@/supabase/request-error";

import { type AuthErrorKey } from "./auth-error";
import { fetchSession } from "./load-session";
import { type Session, type SocialProvider, useSession } from "./session-provider";

/** ログインした人を、続きの画面から始める */
export const useSignIn = () => {
  const { hasAgreed, openSession } = useSession();
  const { setPets } = usePets();
  const { setRecords } = useRecords();

  // ペットと記録は、Supabase につなぐまでの仮の動き。登録が終わっている人には、見本のデータを出す。
  // 途中の人が登録したペットは残っていないので、ペットの登録から始まる
  const start = (session: Session) => {
    setPets(session.isOnboarding ? [] : samplePets);
    setRecords(session.isOnboarding ? emptyRecords : sampleRecords);
    openSession(session);
  };

  // LINE・Apple・Google は、まだつないでいない。はじめての人としてログインしたことにして進む
  const signUp = (provider: SocialProvider) => {
    start({
      account: sampleAccounts[provider],
      owner: null,
      hasConsent: true,
      hasAnsweredNotifications: false,
      isOnboarding: true,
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

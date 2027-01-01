import { useNotificationSettings } from "@/notifications/notification-settings-provider";
import { usePets } from "@/pets/pet-provider";
import { clearQueries } from "@/query/query-copy";
import { emptyRecords } from "@/records/empty-records";
import { useRecords } from "@/records/records-provider";
import { supabase } from "@/supabase/client";

import { useSession } from "./session-provider";

/** ログイン画面へ戻り、読み込んだデータも消す。次にログインした人に見えないようにするため */
export const useClearSession = () => {
  const { signOut } = useSession();
  const { clearPets } = usePets();
  const { setRecords } = useRecords();
  const { resetSettings } = useNotificationSettings();

  return () => {
    signOut();
    clearPets();
    setRecords(emptyRecords);
    clearQueries();
    resetSettings();
  };
};

/**
 * ログアウトして、ログイン画面へ戻る。ほかの端末のログインはそのまま残す。
 * 退会でも使う。退会の処理を作るまでは、アカウントはサーバーに残る
 */
export const useSignOut = () => {
  const clearSession = useClearSession();

  return () => {
    clearSession();
    // 端末のログイン情報は、つながっていなくても消える。サーバーへの連絡に失敗しても、画面には出さない
    void supabase.auth.signOut({ scope: "local" });
  };
};

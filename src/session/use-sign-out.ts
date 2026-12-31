import { useNotificationSettings } from "@/notifications/notification-settings-provider";
import { usePets } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { emptyRecords } from "@/sample-data/records";

import { useSession } from "./session-provider";

/**
 * ログアウトして、ログイン画面へ戻る。次にログインした人に見えないように、読み込んだデータも消す。
 * 退会でも使う。Supabase につなぐまでは、サーバーのデータがないので、やることは同じになる
 */
export const useSignOut = () => {
  const { signOut } = useSession();
  const { setPets } = usePets();
  const { setRecords } = useRecords();
  const { resetSettings } = useNotificationSettings();

  return () => {
    signOut();
    setPets([]);
    setRecords(emptyRecords);
    resetSettings();
  };
};

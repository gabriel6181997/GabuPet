import { useSession } from "@/session/session-provider";
import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type Pet } from "./pet";
import { usePets } from "./pet-provider";
import { updatePet as sendPet } from "./pets-api";

/** ペット情報の編集を保存する。うまくいけば null、失敗したら画面に出す文のキーを返す */
export const useUpdatePet = () => {
  const { account } = useSession();
  const { updatePet } = usePets();
  const userId = account?.userId ?? null;

  return async (previous: Pet, next: Pet): Promise<SaveErrorKey | null> => {
    // LINE・Apple・Google は、まだつないでいない。サーバーに利用者がいないので、アプリの中だけで持つ
    if (userId === null) {
      updatePet(userId, next.id, next);

      return null;
    }

    // 写真だけが送れて、そのあとで失敗することがある。先に updatedAt を空にして、次に開いたときに読み直す
    updatePet(userId, previous.id, { updatedAt: null });

    try {
      updatePet(userId, next.id, await sendPet(next, previous.photo));

      return null;
    } catch (error) {
      console.warn("ペット情報を保存できませんでした", error);

      return getSaveErrorKey(error);
    }
  };
};

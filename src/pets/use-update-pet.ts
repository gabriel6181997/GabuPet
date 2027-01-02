import { useRef } from "react";

import { useSession } from "@/session/session-provider";
import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type Pet } from "./pet";
import { usePets } from "./pet-provider";
import { updatePet as sendPet } from "./pets-api";

/**
 * ペット情報の編集を保存する。うまくいけば null、失敗したら画面に出す文のキーを返す。
 * previous には、画面を開いたときのペットを渡す。今のペットと比べると、ほかの端末で直した所を、自分で直したと見てしまう
 */
export const useUpdatePet = () => {
  const { account } = useSession();
  const { updatePet } = usePets();
  const userId = account?.userId ?? null;
  // この画面から保存しようとして、失敗した内容
  const failedPetsRef = useRef<readonly Pet[]>([]);

  return async (previous: Pet, next: Pet): Promise<SaveErrorKey | null> => {
    // ログアウトしてから画面が閉じるまでの間。保存する相手がいない
    if (userId === null) {
      return null;
    }

    // 写真だけが送れて、そのあとで失敗することがある。先に updatedAt を空にして、次に開いたときに読み直す
    updatePet(userId, previous.id, { updatedAt: null });

    try {
      updatePet(userId, next.id, await sendPet(next, [previous, ...failedPetsRef.current]));
      failedPetsRef.current = [];

      return null;
    } catch (error) {
      failedPetsRef.current = [...failedPetsRef.current, next];
      console.warn("ペット情報を保存できませんでした", error);

      return getSaveErrorKey(error);
    }
  };
};

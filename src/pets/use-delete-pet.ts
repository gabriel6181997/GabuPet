import { router } from "expo-router";

import { useRecords } from "@/records/records-provider";
import { useSession } from "@/session/session-provider";
import { type DeleteErrorKey, getDeleteErrorKey } from "@/supabase/request-error";

import { usePets } from "./pet-provider";
import { deletePet } from "./pets-api";

/**
 * ペットを削除して、ほかのペットのホームへ移る。最後の1匹だったときは、ペットの登録へ移る。
 * onDeleted は、画面が移る直前に呼ぶ。うまくいけば null、失敗したら画面に出す文のキーを返す
 */
export const useDeletePet = () => {
  const { pets, removePet } = usePets();
  const { removePetRecords } = useRecords();
  const { account, restartOnboarding } = useSession();
  const userId = account?.userId ?? null;

  return async (petId: string, onDeleted: () => void): Promise<DeleteErrorKey | null> => {
    const isLastPet = pets.length === 1;

    try {
      // LINE・Apple・Google は、まだつないでいない。サーバーには何もないので、アプリの中だけで消す
      if (userId !== null) {
        await deletePet(petId);
      }
    } catch (error) {
      console.warn("ペットを削除できませんでした", error);

      return getDeleteErrorKey(error);
    }

    onDeleted();

    if (isLastPet) {
      restartOnboarding();
    } else {
      router.dismissTo("/");
    }

    removePet(userId, petId);
    removePetRecords(petId);

    return null;
  };
};

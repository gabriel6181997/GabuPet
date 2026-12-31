import { randomUUID } from "expo-crypto";
import { useState } from "react";

import { useMountedRef } from "@/hooks/use-mounted-ref";
import { useSession } from "@/session/session-provider";
import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { type Pet } from "./pet";
import { type PetFormValues, toPet } from "./pet-form-schema";
import { usePets } from "./pet-provider";
import { createPet, savePetPhoto } from "./pets-api";

/**
 * ペットの登録。先にペットを登録し、そのあと写真を保存する。
 * 写真だけ失敗したときは、登録したペットを photoFailedPet に入れ、もう一度送るか、写真なしで進むかを選んでもらう
 */
export const usePetRegistration = (onRegistered: () => void) => {
  const { account } = useSession();
  const { addPet } = usePets();
  const userId = account?.userId ?? null;
  // 失敗してもう一度押したときに、別のペットとして登録しないように、画面を開いている間は同じ ID を使う
  const [petId] = useState(randomUUID);
  /** 写真のほかは登録し終えたペット。photo には、これから送る写真を入れておく */
  const [photoFailedPet, setPhotoFailedPet] = useState<Pet | null>(null);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  const isMountedRef = useMountedRef();

  // はじめての登録では、ペットができるとすぐ次の画面へ切り替わる。写真まで終わってから入れる
  const finish = (pet: Pet) => {
    setPhotoFailedPet(null);
    addPet(userId, pet);
    onRegistered();
  };

  // 写真だけは送れていることがあるので、updatedAt を空にして、次に開いたときに読み直す
  const finishWithoutPhoto = (pet: Pet) => {
    finish({ ...pet, photo: null, updatedAt: null });
  };

  const savePhoto = async (pet: Pet) => {
    if (pet.photo === null) {
      finish(pet);

      return;
    }

    try {
      const saved = await savePetPhoto(pet.id, pet.photo);
      finish({ ...pet, ...saved });
    } catch (error) {
      console.warn("ペットの写真を保存できませんでした", error);

      // 送っている間に前の画面へ戻った人には、ダイアログを出せない。登録はできているので、写真なしで入れる
      if (isMountedRef.current) {
        setPhotoFailedPet(pet);
      } else {
        finishWithoutPhoto(pet);
      }
    }
  };

  /** うまくいけば null、失敗したら画面に出す文のキーを返す */
  const register = async (values: PetFormValues): Promise<SaveErrorKey | null> => {
    const pet = toPet(petId, values);

    // LINE・Apple・Google は、まだつないでいない。サーバーに利用者がいないので、アプリの中だけで持つ
    if (userId === null) {
      finish(pet);

      return null;
    }

    try {
      const created = await createPet(pet);
      await savePhoto({ ...created, photo: pet.photo });

      return null;
    } catch (error) {
      console.warn("ペットを登録できませんでした", error);

      return getSaveErrorKey(error);
    }
  };

  const retryPhoto = async () => {
    if (photoFailedPet === null) {
      return;
    }

    setIsSavingPhoto(true);
    await savePhoto(photoFailedPet);
    setIsSavingPhoto(false);
  };

  const skipPhoto = () => {
    if (photoFailedPet === null) {
      return;
    }

    finishWithoutPhoto(photoFailedPet);
  };

  return { register, photoFailedPet, isSavingPhoto, retryPhoto, skipPhoto };
};

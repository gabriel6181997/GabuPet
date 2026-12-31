import { type ImageSourcePropType } from "react-native";

import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { saveProfile, updateOwnerName, updateOwnerPhoto } from "./profile-api";
import { type Owner, useSession } from "./session-provider";

/** 飼い主の保存。どれも、うまくいけば null、失敗したら画面に出す文のキーを返す */
export const useOwner = () => {
  const { account, owner, saveOwner } = useSession();
  const userId = account?.userId ?? null;

  const save = async (
    values: Partial<Owner>,
    send: (userId: string) => Promise<Partial<Owner>>,
  ): Promise<SaveErrorKey | null> => {
    // LINE・Apple・Google は、まだつないでいない。サーバーに利用者がいないので、アプリの中だけで持つ
    if (userId === null) {
      saveOwner(null, values);

      return null;
    }

    // 画像だけが送れて、そのあとで失敗することがある。先に updatedAt を空にして、次に開いたときに読み直す
    if (owner !== null) {
      saveOwner(userId, { updatedAt: null });
    }

    try {
      saveOwner(userId, await send(userId));

      return null;
    } catch (error) {
      console.warn("飼い主を保存できませんでした", error);

      return getSaveErrorKey(error);
    }
  };

  /** 名前の画面で「次へ」を押したとき */
  const register = (name: string, photo: ImageSourcePropType | null) => {
    return save({ name, photo }, (id) => {
      return saveProfile(id, name, photo);
    });
  };

  const changeName = (name: string) => {
    return save({ name }, (id) => {
      return updateOwnerName(id, name);
    });
  };

  const changePhoto = (photo: ImageSourcePropType) => {
    return save({ photo }, (id) => {
      return updateOwnerPhoto(id, photo);
    });
  };

  return { register, changeName, changePhoto };
};

import { type ImageSourcePropType } from "react-native";

import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

import { saveProfile, updateOwnerName, updateOwnerPhoto } from "./profile-api";
import { useSession } from "./session-provider";
import { type Owner } from "./types";

/** 飼い主の保存。どれも、うまくいけば null、失敗したら画面に出す文のキーを返す */
export const useOwner = () => {
  const { account, owner, saveOwner } = useSession();
  const userId = account?.userId ?? null;

  const save = async (send: (userId: string) => Promise<Partial<Owner>>): Promise<SaveErrorKey | null> => {
    // ログアウトしてから画面が閉じるまでの間。保存する相手がいない
    if (userId === null) {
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
    return save((id) => {
      return saveProfile(id, name, photo);
    });
  };

  const changeName = (name: string) => {
    return save((id) => {
      return updateOwnerName(id, name);
    });
  };

  const changePhoto = (photo: ImageSourcePropType) => {
    return save((id) => {
      return updateOwnerPhoto(id, photo);
    });
  };

  return { register, changeName, changePhoto };
};

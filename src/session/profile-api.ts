import { type ImageSourcePropType } from "react-native";

import { deletePhoto, downloadPhoto, uploadPhoto } from "@/photos/photo-storage";
import { toJpeg } from "@/photos/to-jpeg";
import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";

import { type Owner } from "./session-provider";

type ProfileRow = { display_name: string; avatar_path: string | null; updated_at: string };

// 一番大きく出すところ（88pt）の、高精細な画面での大きさに余裕を持たせた長さ
const avatarLength = 512;

const getAvatarLocation = (userId: string) => {
  return { bucket: "avatars", path: `${userId}/avatar.jpg` } as const;
};

const toPhoto = (base64: string) => {
  return { uri: `data:image/jpeg;base64,${base64}` };
};

/** 端末で選んだ写真や、保存した写真の場所。アプリに入っている画像のときは null */
export const getPhotoUri = (photo: ImageSourcePropType | null) => {
  return photo !== null && typeof photo === "object" && "uri" in photo ? (photo.uri ?? null) : null;
};

const saveAvatar = async (userId: string, photo: ImageSourcePropType) => {
  const uri = getPhotoUri(photo);

  if (uri === null) {
    throw new Error("送れない写真です");
  }

  const base64 = await toJpeg(uri, avatarLength);
  await uploadPhoto(getAvatarLocation(userId), base64);

  return toPhoto(base64);
};

/**
 * 保存した飼い主を読む。名前の画面をまだ終えていない人は null。
 * 画像は、端末に残した写し（cached）から変わっていなければ、読み直さない
 */
export const fetchOwner = async (userId: string, cached: Owner | null): Promise<Owner | null> => {
  const { data, error, status } = await supabase
    .from("profiles")
    .select("display_name, avatar_path, updated_at")
    .eq("id", userId)
    .maybeSingle<ProfileRow>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  if (data === null) {
    return null;
  }

  const owner = { name: data.display_name, photo: null, updatedAt: data.updated_at };

  if (data.avatar_path === null) {
    return owner;
  }

  if (cached !== null && cached.updatedAt === data.updated_at) {
    return { ...owner, photo: cached.photo };
  }

  try {
    return { ...owner, photo: toPhoto(await downloadPhoto(getAvatarLocation(userId))) };
  } catch (downloadError) {
    console.warn("プロフィール画像を読み込めませんでした", downloadError);

    // 画像がなくても使えるので、先へ進める。updatedAt を空にして、次に開いたときに読み直す
    return { ...owner, updatedAt: null };
  }
};

/** 名前の画面で「次へ」を押したとき。飼い主と、通知の設定の行を作る。戻ってもう一度押したときは、書き換える */
export const saveProfile = async (userId: string, name: string, photo: ImageSourcePropType | null): Promise<Owner> => {
  // 飼い主の行があると名前の画面は終わったことになるので、ほかを先に済ませる
  const settings = await supabase
    .from("notification_settings")
    .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });

  if (settings.error) {
    throw createRequestError(settings.status === 0, settings.error);
  }

  const savedPhoto = photo && (await saveAvatar(userId, photo));
  const { data, error, status } = await supabase
    .from("profiles")
    .upsert({
      id: userId,
      display_name: name,
      avatar_path: savedPhoto && getAvatarLocation(userId).path,
    })
    .select("updated_at")
    .single<Pick<ProfileRow, "updated_at">>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  if (savedPhoto === null) {
    // 一度送ってから「画像なし」に選び直したとき。消せなくても、どこにも出ない
    await deletePhoto(getAvatarLocation(userId)).catch((deleteError: unknown) => {
      console.warn("使わないプロフィール画像を消せませんでした", deleteError);
    });
  }

  return { name, photo: savedPhoto, updatedAt: data.updated_at };
};

const updateProfile = async (userId: string, values: Partial<Pick<ProfileRow, "display_name" | "avatar_path">>) => {
  const { data, error, status } = await supabase
    .from("profiles")
    .update(values)
    .eq("id", userId)
    .select("updated_at")
    .single<Pick<ProfileRow, "updated_at">>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return data.updated_at;
};

export const updateOwnerName = async (userId: string, name: string): Promise<Partial<Owner>> => {
  await updateProfile(userId, { display_name: name });

  // ほかの端末で画像を変えていると、手元の画像は古い。updatedAt を空にして、次に開いたときに読み直す
  return { name, updatedAt: null };
};

export const updateOwnerPhoto = async (userId: string, photo: ImageSourcePropType): Promise<Partial<Owner>> => {
  const savedPhoto = await saveAvatar(userId, photo);
  const updatedAt = await updateProfile(userId, { avatar_path: getAvatarLocation(userId).path });

  return { photo: savedPhoto, updatedAt };
};

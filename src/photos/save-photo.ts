import { type ImageSourcePropType } from "react-native";

import { downloadPhoto, type PhotoLocation, uploadPhoto } from "./photo-storage";
import { toJpeg } from "./to-jpeg";

// 一番大きく出すところ（プロフィールの丸い写真）の、高精細な画面での大きさに余裕を持たせた長さ
const profilePhotoLength = 512;

const toPhoto = (base64: string) => {
  return { uri: `data:image/jpeg;base64,${base64}` };
};

/** 端末で選んだ写真や、保存した写真の場所。アプリに入っている画像のときは null */
export const getPhotoUri = (photo: ImageSourcePropType | null) => {
  return photo !== null && typeof photo === "object" && "uri" in photo ? (photo.uri ?? null) : null;
};

/** 飼い主やペットの写真を縮めて保存する。返した写真は、読み直さずにそのまま画面に出せる */
export const saveProfilePhoto = async (location: PhotoLocation, photo: ImageSourcePropType) => {
  const uri = getPhotoUri(photo);

  if (uri === null) {
    throw new Error("送れない写真です");
  }

  const base64 = await toJpeg(uri, profilePhotoLength);
  await uploadPhoto(location, base64);

  return toPhoto(base64);
};

export const loadPhoto = async (location: PhotoLocation) => {
  return toPhoto(await downloadPhoto(location));
};

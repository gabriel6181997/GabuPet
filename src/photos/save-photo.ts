import { type ImageSourcePropType } from "react-native";

import { downloadPhoto, type PhotoLocation, uploadPhoto } from "./photo-storage";
import { toJpeg } from "./to-jpeg";

// 一番大きく出すところ（プロフィールの丸い写真）の、高精細な画面での大きさに余裕を持たせた長さ
const profilePhotoLength = 512;

// 証明書は、拡大して細かい文字まで読めるようにする。JPEG にすると、保存先の上限（5MB）より十分小さい
const certificatePhotoLength = 2000;

// スクリーンショットの文字を読める長さ
const screenshotLength = 2000;

const toPhoto = (base64: string) => {
  return { uri: `data:image/jpeg;base64,${base64}` };
};

/** 端末で選んだ写真や、保存した写真の場所。アプリに入っている画像のときは null */
export const getPhotoUri = (photo: ImageSourcePropType | null) => {
  return photo !== null && typeof photo === "object" && "uri" in photo ? (photo.uri ?? null) : null;
};

/** 端末で選んだ写真を縮めて JPEG にし、Base64 の文字で返す */
const toPhotoBase64 = async (photo: ImageSourcePropType, maxLength: number) => {
  const uri = getPhotoUri(photo);

  if (uri === null) {
    throw new Error("送れない写真です");
  }

  return await toJpeg(uri, maxLength);
};

/** 写真を縮めて保存する。返した写真は、読み直さずにそのまま画面に出せる */
const savePhoto = async (location: PhotoLocation, photo: ImageSourcePropType, maxLength: number) => {
  const base64 = await toPhotoBase64(photo, maxLength);
  await uploadPhoto(location, base64);

  return toPhoto(base64);
};

/** 飼い主やペットの写真を保存する */
export const saveProfilePhoto = (location: PhotoLocation, photo: ImageSourcePropType) => {
  return savePhoto(location, photo, profilePhotoLength);
};

/** ワクチン接種証明書の写真を保存する */
export const saveCertificatePhoto = (location: PhotoLocation, photo: ImageSourcePropType) => {
  return savePhoto(location, photo, certificatePhotoLength);
};

/** 読み取りに送る証明書の写真。保存するのは、読み取った内容を確かめてから */
export const toCertificateBase64 = (photo: ImageSourcePropType) => {
  return toPhotoBase64(photo, certificatePhotoLength);
};

/** お問い合わせに添えるスクリーンショット。保存はせず、メールに付けて送る */
export const toScreenshotBase64 = (photo: ImageSourcePropType) => {
  return toPhotoBase64(photo, screenshotLength);
};

export const loadPhoto = async (location: PhotoLocation) => {
  return toPhoto(await downloadPhoto(location));
};

import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";
import { decodeBase64, encodeBase64 } from "@/utils/base64";

type PhotoLocation = {
  /** 写真の置き場所（Storage のバケット） */
  bucket: "avatars";
  path: string;
};

// サーバーに届かなかったときだけ、この種類のエラーになる
const toRequestError = (error: unknown) => {
  return createRequestError(error instanceof Error && error.name === "StorageUnknownError", error);
};

/** JPEG の写真を置く。同じ場所にあれば差し替えるので、古い写真は残らない */
export const uploadPhoto = async (location: PhotoLocation, base64: string) => {
  // React Native では Blob や File をうまく送れないので、バイト列で送る
  const { error } = await supabase.storage
    .from(location.bucket)
    .upload(location.path, decodeBase64(base64), { contentType: "image/jpeg", cacheControl: "0", upsert: true });

  if (error) {
    throw toRequestError(error);
  }
};

/** 写真を読み、Base64 の文字で返す。置き場所は非公開なので、短い時間だけ使える URL を作って読む */
export const downloadPhoto = async (location: PhotoLocation) => {
  const { data, error } = await supabase.storage.from(location.bucket).createSignedUrl(location.path, 60);

  if (error) {
    throw toRequestError(error);
  }

  const response = await fetch(data.signedUrl);

  if (!response.ok) {
    throw createRequestError(false, response.status);
  }

  return encodeBase64(await response.arrayBuffer());
};

export const deletePhoto = async (location: PhotoLocation) => {
  const { error } = await supabase.storage.from(location.bucket).remove([location.path]);

  if (error) {
    throw toRequestError(error);
  }
};

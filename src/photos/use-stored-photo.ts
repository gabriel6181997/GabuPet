import { skipToken, useQuery } from "@tanstack/react-query";
import { type ImageSourcePropType } from "react-native";

import { getLoadStatus } from "@/query/load-status";
import { photoKey, queryClient } from "@/query/query-client";

import { type PhotoLocation } from "./photo-storage";
import { loadPhoto } from "./save-photo";

/** 保存した写真を画面に出すときの状態 */
export type StoredPhoto =
  | { status: "ready"; photo: ImageSourcePropType }
  | { status: "loading" }
  | { status: "offline" | "failed"; reload: () => void };

const getPhotoKey = (location: PhotoLocation | null) => {
  return [photoKey, location?.bucket, location?.path];
};

/** 保存したばかりの写真を、読み直さずに画面に出せるようにする */
export const keepStoredPhoto = (location: PhotoLocation, photo: { uri: string }) => {
  queryClient.setQueryData(getPhotoKey(location), photo);
};

/** 保存した写真を、画面に出すときに読む。写真がない（location が null の）ときは読まない */
export const useStoredPhoto = (location: PhotoLocation | null): StoredPhoto => {
  const query = useQuery({
    queryKey: getPhotoKey(location),
    queryFn:
      location === null
        ? skipToken
        : () => {
            return loadPhoto(location);
          },
  });
  const status = getLoadStatus(query);

  if (query.data !== undefined) {
    return { status: "ready", photo: query.data };
  }

  if (status === "offline" || status === "failed") {
    return {
      status,
      reload: () => {
        void query.refetch();
      },
    };
  }

  return { status: "loading" };
};

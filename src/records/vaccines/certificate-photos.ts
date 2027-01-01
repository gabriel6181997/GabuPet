import { type ImageSourcePropType } from "react-native";

import { deletePhoto, deletePhotoFolder, type PhotoLocation } from "@/photos/photo-storage";
import { saveCertificatePhoto } from "@/photos/save-photo";
import { keepStoredPhoto } from "@/photos/use-stored-photo";
import { type DeleteErrorKey, getDeleteErrorKey, getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

const bucket = "pets";

type VaccineIds = { id: string; petId: string };

const getFolder = (vaccine: VaccineIds) => {
  return `${vaccine.petId}/vaccinations/${vaccine.id}`;
};

/** 写真の置き場所。差し替えるたびに photoId を新しくし、前の写真と取り違えないようにする */
export const getCertificatePath = (vaccine: VaccineIds, photoId: string) => {
  return `${getFolder(vaccine)}/${photoId}.jpg`;
};

export const getCertificateLocation = (path: string): PhotoLocation => {
  return { bucket, path };
};

/** 証明書の写真を送る。うまくいけば null、失敗したら画面に出す文のキーを返す */
export const uploadCertificate = async (path: string, photo: ImageSourcePropType): Promise<SaveErrorKey | null> => {
  const location = getCertificateLocation(path);

  try {
    keepStoredPhoto(location, await saveCertificatePhoto(location, photo));

    return null;
  } catch (error) {
    console.warn("証明書の写真を保存できませんでした", error);

    return getSaveErrorKey(error);
  }
};

/** 差し替える前の写真を消す。差し替えは済んでいるので、失敗しても知らせない。残った写真は、記録を削除するときに消える */
export const deleteOldCertificate = async (path: string) => {
  try {
    await deletePhoto(getCertificateLocation(path));
  } catch (error) {
    console.warn("差し替える前の証明書の写真を消せませんでした", error);
  }
};

/** その記録の写真を、途中で切れて残ったものも含めてすべて消す */
export const deleteAllCertificates = async (vaccine: VaccineIds): Promise<DeleteErrorKey | null> => {
  try {
    await deletePhotoFolder(bucket, getFolder(vaccine));

    return null;
  } catch (error) {
    console.warn("証明書の写真を削除できませんでした", error);

    return getDeleteErrorKey(error);
  }
};

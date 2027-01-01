import { randomUUID } from "expo-crypto";
import { type ImageSourcePropType } from "react-native";

import { type DeleteErrorKey, type SaveErrorKey, toDeleteErrorKey } from "@/supabase/request-error";

import { type VaccineRecord } from "../models";
import { useRecords } from "../records-provider";
import {
  deleteAllCertificates,
  deleteOldCertificate,
  getCertificatePath,
  uploadCertificate,
} from "./certificate-photos";

/** 保存してある記録の、証明書の写真を差し替える・消す。うまくいけば null、失敗したら画面に出す文のキーを返す */
export const useCertificateEditor = () => {
  const { vaccines } = useRecords();

  /** 写真がまだない記録にも使う */
  const replacePhoto = async (record: VaccineRecord, photo: ImageSourcePropType): Promise<SaveErrorKey | null> => {
    const certificatePath = getCertificatePath(record, randomUUID());
    // 前の写真は最後に消す。途中で失敗しても、前の写真が残る
    const errorKey =
      (await uploadCertificate(certificatePath, photo)) ?? (await vaccines.update({ ...record, certificatePath }));

    if (errorKey === null && record.certificatePath !== null) {
      void deleteOldCertificate(record.certificatePath);
    }

    return errorKey;
  };

  /** 先に写真を消す。「写真なし」にしてから失敗すると、消したつもりの写真がサーバーに残る */
  const deletePhoto = async (record: VaccineRecord): Promise<DeleteErrorKey | null> => {
    return (
      (await deleteAllCertificates(record)) ??
      toDeleteErrorKey(await vaccines.update({ ...record, certificatePath: null }))
    );
  };

  return { replacePhoto, deletePhoto };
};

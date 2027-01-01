import { type ImageSourcePropType } from "react-native";

import { useSelectedPet } from "@/pets/pet-provider";

import { useRecords } from "../records-provider";
import { useRecordCreator } from "../use-record-creator";
import { getCertificatePath, uploadCertificate } from "./certificate-photos";
import { toVaccineRecord, type VaccineFormValues } from "./vaccine-form-schema";

/** ワクチンの記録を、証明書の写真と一緒に追加する。手で入力する画面と、読み取り結果の画面で使う */
export const useVaccineCreator = (onAdded: () => void) => {
  const pet = useSelectedPet();
  const { vaccines } = useRecords();
  const { recordId, addRecord } = useRecordCreator(vaccines, onAdded);

  /** 写真を先に送る。写真だけ失敗したときに、写真のない記録ができないようにするため */
  const addVaccine = async (values: VaccineFormValues, photo: ImageSourcePropType | null) => {
    const ids = { id: recordId, petId: pet.id };
    // 失敗してもう一度押したときは、同じ場所に上書きする
    const certificatePath = photo === null ? null : getCertificatePath(ids, recordId);
    const errorKey =
      photo === null || certificatePath === null ? null : await uploadCertificate(certificatePath, photo);

    return errorKey ?? addRecord(toVaccineRecord({ ...ids, certificatePath }, values));
  };

  return { addVaccine };
};

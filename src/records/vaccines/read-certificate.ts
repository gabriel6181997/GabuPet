import { FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";
import { type ImageSourcePropType } from "react-native";

import { type Species } from "@/pets/pet";
import { toCertificateBase64 } from "@/photos/save-photo";
import { supabase } from "@/supabase/client";
import { type DateString } from "@/utils/date";

import { type VaccineType } from "../types";

/** 証明書から読み取った値。読み取れなかった項目は null */
export type CertificateReading = {
  vaccineType: VaccineType | null;
  brandName: string | null;
  administeredOn: DateString | null;
  nextDueOn: DateString | null;
  clinicName: string | null;
};

/** 読み取れなかったときの文。翻訳ファイルのキーで持つ */
export type ScanErrorKey = "error.offline" | "error.scan" | "error.scanLimit";

/** 証明書の写真を読み取る。AI の鍵をアプリに入れないように、Edge Function で読み取る */
export const readCertificate = async (photo: ImageSourcePropType, species: Species): Promise<CertificateReading> => {
  const { data, error } = await supabase.functions.invoke<{ reading: CertificateReading }>("read-certificate", {
    body: { species, photo: await toCertificateBase64(photo) },
  });

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("読み取った結果が返ってきませんでした");
  }

  return data.reading;
};

export const getScanErrorKey = (error: unknown): ScanErrorKey => {
  if (error instanceof FunctionsFetchError) {
    return "error.offline";
  }

  // 同じ人が1日に読み取れる数を超えると、429 が返る
  if (error instanceof FunctionsHttpError && (error.context as Response).status === 429) {
    return "error.scanLimit";
  }

  return "error.scan";
};

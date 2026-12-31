import { type ImageSourcePropType } from "react-native";

import { type Species } from "@/pets/pet";
import { addMonths, type DateString, toDateString } from "@/utils/date";

import { type VaccineType } from "../types";

/** 証明書から読み取った値。読み取れなかった項目は null */
export type CertificateReading = {
  vaccineType: VaccineType | null;
  brandName: string | null;
  administeredOn: DateString | null;
  nextDueOn: DateString | null;
  clinicName: string | null;
};

const READING_TIME_MS = 1200;

/**
 * 証明書の写真を読み取る。
 * Supabase の Edge Function につなぐまでの仮の処理で、写真はどこにも送らず、どの写真でも同じ見本の値を返す
 */
export const readCertificate = async (_photo: ImageSourcePropType, species: Species): Promise<CertificateReading> => {
  await new Promise((resolve) => {
    setTimeout(resolve, READING_TIME_MS);
  });

  const today = toDateString(new Date());

  return {
    vaccineType: species === "cat" ? "combo_3" : "combo_6",
    brandName: species === "cat" ? "フェリバック L-3" : "見本ワクチン 6",
    administeredOn: today,
    nextDueOn: addMonths(today, 12),
    clinicName: species === "cat" ? "さくら動物病院" : "みなと動物病院",
  };
};

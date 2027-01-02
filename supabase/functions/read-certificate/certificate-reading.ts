import { type CertificateText } from "./certificate-text.ts";
import { type Species } from "./scan-request.ts";
import { getProductNames, getVaccineType } from "./vaccine-type.ts";

/** アプリに返す値。読み取れなかった項目は null */
export type CertificateReading = {
  vaccineType: string | null;
  brandName: string | null;
  administeredOn: string | null;
  nextDueOn: string | null;
  clinicName: string | null;
};

const emptyReading: CertificateReading = {
  vaccineType: null,
  brandName: null,
  administeredOn: null,
  nextDueOn: null,
  clinicName: null,
};

// 商品名や病院の名前にしては長すぎるものは、関係ない文章を読んでいる
const maxNameLength = 100;

const toName = (text: string | null) => {
  const name = text?.trim() ?? "";

  return name !== "" && name.length <= maxNameLength ? name : null;
};

/** "2026-02-30" のような、ない日付は null にする */
const toDate = (text: string | null) => {
  if (text === null || !/^20\d{2}-\d{2}-\d{2}$/.test(text)) {
    return null;
  }

  const date = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? text : null;
};

/** 世界で一番早く日付が変わる所の今日。利用者がどこにいても、今日の接種を未来の日付と見ないようにする */
const getLatestToday = () => {
  return new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
};

export const toCertificateReading = (text: CertificateText | null, species: Species): CertificateReading => {
  if (text === null || !text.isVaccinationCertificate) {
    return emptyReading;
  }

  const readDate = toDate(text.administeredOn);
  const administeredOn = readDate !== null && readDate <= getLatestToday() ? readDate : null;
  const nextDueOn = toDate(text.nextDueOn);

  return {
    vaccineType: getVaccineType(text, species),
    brandName: toName(getProductNames(text).join(" + ")),
    administeredOn,
    // 接種日より前の予定日は、どちらかを読み違えている
    nextDueOn: nextDueOn !== null && administeredOn !== null && nextDueOn <= administeredOn ? null : nextDueOn,
    clinicName: toName(text.clinicName),
  };
};

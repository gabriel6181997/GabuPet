import { useLanguage } from "@/i18n/language-provider";
import { privacyEn } from "@/sample-data/legal/privacy-en";
import { privacyJa } from "@/sample-data/legal/privacy-ja";
import { termsEn } from "@/sample-data/legal/terms-en";
import { termsJa } from "@/sample-data/legal/terms-ja";

import { type LegalDocument } from "./legal-document";

export type LegalDocumentKind = "terms" | "privacy";

const documents = {
  terms: { ja: termsJa, en: termsEn },
  privacy: { ja: privacyJa, en: privacyEn },
} as const;

/** 表示している言語の本文。microCMS につなぐまでは、デザインカンプの文章を仮に出す */
export const useLegalDocument = (kind: LegalDocumentKind): LegalDocument => {
  const { language } = useLanguage();

  return documents[kind][language];
};

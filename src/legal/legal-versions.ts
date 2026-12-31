import { type LegalDocumentKind } from "./use-legal-document";

/**
 * 今の規約の版。中身が変わる改定をしたときだけ上げる（誤字を直しただけなら上げない）。
 * 上げると、前の版に同意した人には、次にアプリを開いたときに再同意の画面（36）が出る。
 * microCMS につなぐまでは、ここに書く。日本語版と英語版で同じ番号にする
 */
export const legalVersions: Record<LegalDocumentKind, string> = { terms: "1", privacy: "1" };

const documents = ["terms", "privacy"] as const satisfies LegalDocumentKind[];

type Consent = { document: string; version: string };

/** まだ今の版に同意していない規約 */
export const getMissingConsents = (consents: readonly Consent[]) => {
  return documents
    .filter((document) => {
      return !consents.some((consent) => {
        return consent.document === document && consent.version === legalVersions[document];
      });
    })
    .map((document) => {
      return { document, version: legalVersions[document] };
    });
};

export type LegalDocumentKind = "terms" | "privacy";

type LegalBlock = { type: "paragraph"; text: string } | { type: "list"; items: readonly string[] };

/** 利用規約・プライバシーポリシーの本文 */
export type LegalDocument = {
  /** 「2027年○月○日 制定」のような、日付の1行 */
  effectiveDate: string;
  /** 日本語版が正式なものだという断り。日本語版にはない */
  notice: string | null;
  /** かんたんまとめ */
  summary: readonly string[];
  sections: readonly { title: string; blocks: readonly LegalBlock[] }[];
  /** 「以上」。英語版にはない */
  closing: string | null;
};

import { z } from "zod";

/** ワクチンで防ぐ病気 */
export const diseases = [
  "feline_rhinotracheitis",
  "feline_calicivirus",
  "feline_panleukopenia",
  "feline_leukemia",
  "feline_chlamydia",
  "canine_distemper",
  "canine_parvovirus",
  "canine_adenovirus",
  "canine_parainfluenza",
  "canine_coronavirus",
  "canine_leptospirosis",
] as const;

export type Disease = (typeof diseases)[number];

/**
 * AI が証明書から書き写すもの。何種混合かは AI に決めさせず、書いてあることから vaccine-type.ts で決める。
 * 飼い主の氏名や住所は、書き写す欄を作らない
 */
export const certificateTextSchema = z.object({
  isVaccinationCertificate: z.boolean(),
  /** 貼ってあるシールの商品名 */
  stickerProducts: z.array(z.string()),
  /** 紙に印刷・手書きされた商品名 */
  writtenProducts: z.array(z.string()),
  isRabies: z.boolean(),
  /** 「3種混合」のように書いてある数字 */
  combinationCount: z.number().int().nullable(),
  diseases: z.array(z.enum(diseases)),
  /** 書いてあるレプトスピラの血清型の数 */
  leptospiraSerovarCount: z.number().int().nullable(),
  /** 「猫カリシウイルス感染症3価」のように書いてある数字 */
  calicivirusStrainCount: z.number().int().nullable(),
  administeredOn: z.string().nullable(),
  nextDueOn: z.string().nullable(),
  clinicName: z.string().nullable(),
});

export type CertificateText = z.infer<typeof certificateTextSchema>;

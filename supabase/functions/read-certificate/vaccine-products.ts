import { type Disease } from "./certificate-text.ts";

/** ワクチンの中身 */
export type VaccineContents = {
  diseases: readonly Disease[];
  leptospiraSerovarCount?: number;
  calicivirusStrainCount?: number;
};

const catCore = ["feline_rhinotracheitis", "feline_calicivirus", "feline_panleukopenia"] as const;
const dogCore = ["canine_distemper", "canine_adenovirus", "canine_parainfluenza", "canine_parvovirus"] as const;

type VaccineProduct = VaccineContents & { name: string };

/**
 * 商品の正しい名前と中身。
 * 農林水産省の動物医薬品検査所「検定対象外シードロット製剤製造販売数量」（令和5・6年度）で、中身を確かめたものだけを入れる
 * https://www.maff.go.jp/nval/kentei_kensa/index.html
 */
const products: VaccineProduct[] = [
  // 猫
  { name: "フェリバック L-3", diseases: catCore },
  { name: "フェリバック 3", diseases: catCore },
  { name: "ノビバック TRICAT", diseases: catCore },
  { name: "フェロセル CVR", diseases: catCore },
  { name: "ビルバゲン CRP", diseases: catCore },
  { name: "ピュアバックス RCP", diseases: catCore },
  { name: "ピュアバックス RCP-FeLV", diseases: [...catCore, "feline_leukemia"] },
  { name: "ピュアバックス RCPCh-FeLV", diseases: [...catCore, "feline_leukemia", "feline_chlamydia"] },
  // 犬
  { name: "ノビバック DHPPi", diseases: dogCore },
  { name: "ノビバック DHPPi+L", diseases: [...dogCore, "canine_leptospirosis"], leptospiraSerovarCount: 2 },
  { name: "ノビバック LEPTO", diseases: ["canine_leptospirosis"], leptospiraSerovarCount: 2 },
  { name: "バンガード プラス 5", diseases: dogCore },
  { name: "バンガード プラス 5/CV", diseases: [...dogCore, "canine_coronavirus"] },
  {
    name: "バンガード プラス 5/CV-L",
    diseases: [...dogCore, "canine_coronavirus", "canine_leptospirosis"],
    leptospiraSerovarCount: 2,
  },
  { name: "バンガード L4", diseases: ["canine_leptospirosis"], leptospiraSerovarCount: 4 },
  { name: "ビルバゲン DA2PPi", diseases: dogCore },
  { name: "ビルバゲン DA2PPi/L", diseases: [...dogCore, "canine_leptospirosis"], leptospiraSerovarCount: 2 },
];

/** 全角と半角、大文字と小文字、空白や記号、英語とカタカナの違いをなくす */
const normalizeProductName = (name: string) => {
  return (
    name
      .replace(/[®™]/g, "")
      .normalize("NFKC")
      .toUpperCase()
      .replace(/[^\p{L}\p{N}.]/gu, "")
      .replace(/^(猫|犬)用/, "")
      .replace(/^NOBIVAC/, "ノビバック")
      .replace(/^VANGUARD/, "バンガード")
      .replace(/^PUREVAX/, "ピュアバックス")
      .replace(/^VIRBAGEN/, "ビルバゲン")
      .replace(/^FELOCELL/, "フェロセル")
      // 「バンガード」の長音が、ハイフンで書いてあることがある
      .replace(/^バンガド/, "バンガード")
      .replace(/^バンガードPLUS/, "バンガードプラス")
      // 中身は同じで、量だけが違う
      .replace(/FELV0\.5$/, "FELV")
  );
};

/** 濁点と半濁点をなくす。小さな文字では、AI が「バ」を「パ」と読み違えることがある */
const removeVoicedMarks = (name: string) => {
  return name.normalize("NFD").replace(/[\u3099\u309A]/g, "");
};

/** 知らない商品のときは null */
export const findProduct = (name: string): VaccineProduct | null => {
  const key = removeVoicedMarks(normalizeProductName(name));

  return (
    products.find((product) => {
      return removeVoicedMarks(normalizeProductName(product.name)) === key;
    }) ?? null
  );
};

/** 濁点の読み違いを、正しい商品名に直す。ほかは、証明書に書いてあるとおりにする */
export const correctProductName = (name: string) => {
  const product = findProduct(name);

  return product !== null && normalizeProductName(product.name) !== normalizeProductName(name) ? product.name : name;
};

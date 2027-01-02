import { type CertificateText, type Disease } from "./certificate-text.ts";
import { type Species } from "./scan-request.ts";
import { correctProductName, findProduct, type VaccineContents } from "./vaccine-products.ts";

// アプリで選べる種類（src/records/vaccines/vaccine-types.ts）とそろえる。ないもの（犬の9種など）は、利用者に選んでもらう
const combinationCounts: Record<Species, readonly number[]> = { cat: [3, 4, 5, 7], dog: [5, 6, 7, 8, 10] };

const catCore: readonly Disease[] = ["feline_rhinotracheitis", "feline_calicivirus", "feline_panleukopenia"];
const dogCore: readonly Disease[] = [
  "canine_distemper",
  "canine_adenovirus",
  "canine_parainfluenza",
  "canine_parvovirus",
];

const countCatCombination = (contents: VaccineContents): number | null => {
  const has = (disease: Disease) => {
    return contents.diseases.includes(disease);
  };

  if (!catCore.every(has)) {
    return null;
  }

  // 7種は、5種のうちのカリシウイルスが3つの型になったもの。3種では、型がいくつあっても3種と呼ぶ
  if (has("feline_leukemia") && has("feline_chlamydia")) {
    return contents.calicivirusStrainCount === 3 ? 7 : 5;
  }

  if (has("feline_chlamydia")) {
    return null;
  }

  return has("feline_leukemia") ? 4 : 3;
};

const countDogCombination = (contents: VaccineContents): number | null => {
  const has = (disease: Disease) => {
    return contents.diseases.includes(disease);
  };

  if (!dogCore.every(has)) {
    return null;
  }

  const leptospiraCount = has("canine_leptospirosis") ? (contents.leptospiraSerovarCount ?? null) : 0;

  // レプトスピラは型の数だけ数えるので、型がわからないと決められない
  if (leptospiraCount === null) {
    return null;
  }

  // アデノウイルスは、伝染性肝炎と伝染性喉頭気管炎の2つを防ぐので、2つと数える
  return dogCore.length + 1 + (has("canine_coronavirus") ? 1 : 0) + leptospiraCount;
};

/** 一緒に打った商品の中身を足す。1つでも知らない商品があれば null */
const mergeProducts = (names: string[]): VaccineContents | null => {
  const products = names.map(findProduct);

  if (products.length === 0 || products.includes(null)) {
    return null;
  }

  return {
    diseases: products.flatMap((product) => {
      return product?.diseases ?? [];
    }),
    leptospiraSerovarCount: Math.max(
      ...products.map((product) => {
        return product?.leptospiraSerovarCount ?? 0;
      }),
    ),
  };
};

/** 実際に打ったものはシールでわかるので、シールがあればそちらを使う。紙の商品名は、はじめから印刷されていることがある */
export const getProductNames = (text: CertificateText) => {
  const names = text.stickerProducts.length > 0 ? text.stickerProducts : text.writtenProducts;

  return [
    ...new Set(
      names.map((name) => {
        return correctProductName(name.trim());
      }),
    ),
  ].filter((name) => {
    return name !== "";
  });
};

/**
 * 証明書に書いてあることから、アプリの種類を決める。
 * 商品と「○種混合」の数字が食い違うときは、決めずに null を返す
 */
export const getVaccineType = (text: CertificateText, species: Species): string | null => {
  const countContents = species === "cat" ? countCatCombination : countDogCombination;
  const product = mergeProducts(getProductNames(text));
  const productCount = product && countContents(product);
  const diseaseCount = countContents({
    diseases: text.diseases,
    leptospiraSerovarCount: text.leptospiraSerovarCount ?? undefined,
    calicivirusStrainCount: text.calicivirusStrainCount ?? undefined,
  });

  if (text.isRabies) {
    // 狂犬病と混合が1枚に書いてあるときは、どちらの記録にするかを利用者に選んでもらう
    const hasCombination = text.combinationCount !== null || product !== null || text.diseases.length > 0;

    return species === "dog" && !hasCombination ? "rabies" : null;
  }

  // 病気の名前は、紙にはじめから印刷されていて、打ったものと違うことがある。ほかに手がかりがないときだけ使う
  const counts = [productCount, text.combinationCount].filter((count) => {
    return count !== null;
  });
  const count = counts[0] ?? diseaseCount;
  const isConsistent = counts.every((value) => {
    return value === count;
  });

  return count !== null && isConsistent && combinationCounts[species].includes(count) ? `combo_${count}` : null;
};

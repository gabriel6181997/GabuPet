import { type TFunction } from "i18next";

import ja from "@/i18n/locales/ja.json";

import { type Species } from "./pet";

type CatBreed = keyof typeof ja.breeds.cat;
type DogBreed = keyof typeof ja.breeds.dog;

/** 一覧の猫種・犬種のほかに、どちらの種類でも選べるもの */
type CommonBreed = "mixed" | "unknown" | "other";

export type BreedCode = CatBreed | DogBreed | CommonBreed;

const breedCodes = {
  cat: Object.keys(ja.breeds.cat) as CatBreed[],
  dog: Object.keys(ja.breeds.dog) as DogBreed[],
};

const commonBreedKeys = {
  mixed: "petForm.breedMixed",
  unknown: "petForm.breedUnknown",
  other: "petForm.breedOther",
} as const satisfies Record<CommonBreed, string>;

/** 猫種・犬種のコードを、表示する名前にする */
export const getBreedLabel = (t: TFunction, species: Species, code: BreedCode) => {
  if (code === "mixed" || code === "unknown" || code === "other") {
    return t(commonBreedKeys[code]);
  }

  return species === "cat" ? t(`breeds.cat.${code as CatBreed}`) : t(`breeds.dog.${code as DogBreed}`);
};

export type BreedOption = { code: BreedCode; label: string };

/** 猫種・犬種の一覧。日本語は五十音順（翻訳ファイルの順）、英語はアルファベット順に並べる */
export const getBreedOptions = (t: TFunction, species: Species, language: string): BreedOption[] => {
  const options = breedCodes[species].map((code) => {
    return { code, label: getBreedLabel(t, species, code) };
  });

  if (language === "ja") {
    return options;
  }

  return options.sort((a, b) => {
    return a.label.localeCompare(b.label, language);
  });
};

/** ひらがなで探してもカタカナの名前が見つかるように、大文字・小文字、全角・半角、記号の違いもなくす */
export const normalizeForSearch = (text: string) => {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (char) => {
      return String.fromCharCode(char.charCodeAt(0) + 0x60);
    })
    .replace(/[\s・\-‐()（）.'’]/g, "");
};

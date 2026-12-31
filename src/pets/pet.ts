import { type ImageSourcePropType } from "react-native";

import { type DateString } from "@/utils/date";

import { type BreedCode } from "./breeds";

export type Species = "cat" | "dog";

export type Sex = "male" | "female";

export type Pet = {
  id: string;
  species: Species;
  name: string;
  sex: Sex;
  breed: BreedCode;
  /** 猫種・犬種で「その他」を選んだときの名前。それ以外のときは null */
  breedOther: string | null;
  birthDate: DateString;
  coatColor: string | null;
  /** 15桁の数字 */
  microchipNumber: string | null;
  photo: ImageSourcePropType | null;
  /** サーバーの行を最後に変えた日時。手元の写真が古いかもしれないときは null */
  updatedAt: string | null;
};

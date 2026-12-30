import { type ImageSourcePropType } from "react-native";

import { type DateString } from "@/utils/date";

export type Species = "cat" | "dog";

export type Pet = {
  id: string;
  species: Species;
  name: string;
  sex: "male" | "female";
  birthDate: DateString;
  photo: ImageSourcePropType | null;
};

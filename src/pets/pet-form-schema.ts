import { type ImageSourcePropType } from "react-native";
import { z } from "zod";

import { type DateString, toDateString } from "@/utils/date";

import { type BreedCode } from "./breeds";
import { type Pet, type Sex, type Species } from "./pet";

/** まだ選んでいないときは null になる欄。保存するときには、必ず選んであるようにする */
const requiredSelect = <T>() => {
  return z.custom<T | null>().transform((value, context): T => {
    if (value === null) {
      context.addIssue({ code: "custom", message: "validation.select" });

      return z.NEVER;
    }

    return value;
  });
};

/** 番号を見やすく区切る空白やハイフンを取り除く */
const removeSeparators = (text: string) => {
  return text.normalize("NFKC").replace(/[\s\-‐−ー]/g, "");
};

export const petFormSchema = z
  .object({
    photo: z.custom<ImageSourcePropType | null>(),
    species: z.custom<Species>(),
    name: z.string().trim().min(1, "validation.required"),
    sex: requiredSelect<Sex>(),
    breed: requiredSelect<BreedCode>(),
    breedOther: z.string().trim(),
    birthDate: requiredSelect<DateString>().refine((birthDate) => {
      return birthDate <= toDateString(new Date());
    }, "validation.pastDate"),
    coatColor: z.string().trim(),
    microchipNumber: z
      .string()
      .transform(removeSeparators)
      .refine((number) => {
        return number === "" || /^[0-9]{15}$/.test(number);
      }, "petForm.microchipInvalid"),
  })
  .refine(
    (values) => {
      return values.breed !== "other" || values.breedOther !== "";
    },
    {
      path: ["breedOther"],
      message: "validation.required",
      // ほかの欄にエラーがあっても、一緒に確かめる
      when: () => {
        return true;
      },
    },
  );

export type PetFormInput = z.input<typeof petFormSchema>;
export type PetFormValues = z.output<typeof petFormSchema>;

export const emptyPetForm: PetFormInput = {
  photo: null,
  species: "cat",
  name: "",
  sex: null,
  breed: null,
  breedOther: "",
  birthDate: null,
  coatColor: "",
  microchipNumber: "",
};

export const toPetForm = (pet: Pet): PetFormInput => {
  return {
    photo: pet.photo,
    species: pet.species,
    name: pet.name,
    sex: pet.sex,
    breed: pet.breed,
    breedOther: pet.breedOther ?? "",
    birthDate: pet.birthDate,
    coatColor: pet.coatColor ?? "",
    microchipNumber: pet.microchipNumber ?? "",
  };
};

export const toPet = (id: string, values: PetFormValues): Pet => {
  return {
    ...values,
    id,
    breedOther: values.breed === "other" ? values.breedOther : null,
    coatColor: values.coatColor === "" ? null : values.coatColor,
    microchipNumber: values.microchipNumber === "" ? null : values.microchipNumber,
  };
};

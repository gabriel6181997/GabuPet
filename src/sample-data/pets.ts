import petCat from "@/assets/images/illustrations/cat.png";
import petDog from "@/assets/images/illustrations/dog.png";
import { type Pet } from "@/pets/pet";

// Supabase につなぐまでの見本データ
export const samplePets: readonly Pet[] = [
  {
    id: "sample-cat",
    species: "cat",
    name: "ブリ",
    sex: "female",
    breed: "mixed",
    breedOther: null,
    birthDate: "2019-05-10",
    coatColor: "キジトラ",
    microchipNumber: "392141000123456",
    photo: petCat,
  },
  {
    id: "sample-dog",
    species: "dog",
    name: "コタロウ",
    sex: "male",
    breed: "shiba",
    breedOther: null,
    birthDate: "2023-06-01",
    coatColor: null,
    microchipNumber: null,
    photo: petDog,
  },
];

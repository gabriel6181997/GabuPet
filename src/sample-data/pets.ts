import petCat from "@/assets/images/sample/pet-cat.png";
import petDog from "@/assets/images/sample/pet-dog.png";
import { type Pet } from "@/pets/pet";

// Supabase につなぐまでの見本データ
export const samplePets: readonly [Pet, ...Pet[]] = [
  { id: "sample-cat", species: "cat", name: "ブリ", sex: "female", birthDate: "2019-05-10", photo: petCat },
  { id: "sample-dog", species: "dog", name: "コタロウ", sex: "male", birthDate: "2023-06-01", photo: petDog },
];

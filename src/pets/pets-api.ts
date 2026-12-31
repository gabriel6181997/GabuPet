import { type ImageSourcePropType } from "react-native";

import { deletePhotoFolder } from "@/photos/photo-storage";
import { getPhotoUri, loadPhoto, saveProfilePhoto } from "@/photos/save-photo";
import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";
import { type DateString } from "@/utils/date";

import { type BreedCode } from "./breeds";
import { type Pet, type Sex, type Species } from "./pet";

type PetRow = {
  id: string;
  species: Species;
  name: string;
  sex: Sex;
  breed: BreedCode;
  breed_other: string | null;
  birth_date: DateString;
  coat_color: string | null;
  microchip_number: string | null;
  photo_path: string | null;
  updated_at: string;
};

type UpdatedRow = Pick<PetRow, "updated_at">;

// 同じ ID の行がもうあるときのエラー
const duplicateIdCode = "23505";

const petColumns =
  "id, species, name, sex, breed, breed_other, birth_date, coat_color, microchip_number, photo_path, updated_at";

const getPhotoLocation = (petId: string) => {
  return { bucket: "pets", path: `${petId}/photo.jpg` } as const;
};

const toValues = (pet: Pet) => {
  return {
    species: pet.species,
    name: pet.name,
    sex: pet.sex,
    breed: pet.breed,
    breed_other: pet.breedOther,
    birth_date: pet.birthDate,
    coat_color: pet.coatColor,
    microchip_number: pet.microchipNumber,
  };
};

const toPet = async (row: PetRow, cached: Pet | undefined): Promise<Pet> => {
  const pet: Pet = {
    id: row.id,
    species: row.species,
    name: row.name,
    sex: row.sex,
    breed: row.breed,
    breedOther: row.breed_other,
    birthDate: row.birth_date,
    coatColor: row.coat_color,
    microchipNumber: row.microchip_number,
    photo: null,
    updatedAt: row.updated_at,
  };

  if (row.photo_path === null) {
    return pet;
  }

  if (cached?.updatedAt === row.updated_at) {
    return { ...pet, photo: cached.photo };
  }

  try {
    return { ...pet, photo: await loadPhoto(getPhotoLocation(row.id)) };
  } catch (error) {
    console.warn("ペットの写真を読み込めませんでした", error);

    // 写真がなくても使えるので、先へ進める。updatedAt を空にして、次に開いたときに読み直す
    return { ...pet, updatedAt: null };
  }
};

/**
 * 自分のペットを、登録した順に読む。ほかの人のペットは RLS で返ってこない。
 * 写真は、端末に残した写し（cachedPets）から変わっていなければ、読み直さない
 */
export const fetchPets = async (cachedPets: readonly Pet[]): Promise<readonly Pet[]> => {
  const { data, error, status } = await supabase
    .from("pets")
    .select(petColumns)
    .order("created_at")
    .overrideTypes<PetRow[], { merge: false }>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return Promise.all(
    data.map((row) => {
      const cached = cachedPets.find((pet) => {
        return pet.id === row.id;
      });

      return toPet(row, cached);
    }),
  );
};

const updateRow = async (petId: string, values: Partial<PetRow>) => {
  const { data, error, status } = await supabase
    .from("pets")
    .update(values)
    .eq("id", petId)
    .select("updated_at")
    .single<UpdatedRow>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return data.updated_at;
};

/** ペットの写真を保存する。変わった項目だけを返す */
export const savePetPhoto = async (petId: string, photo: ImageSourcePropType): Promise<Partial<Pet>> => {
  const location = getPhotoLocation(petId);
  const savedPhoto = await saveProfilePhoto(location, photo);
  const updatedAt = await updateRow(petId, { photo_path: location.path });

  return { photo: savedPhoto, updatedAt };
};

const fetchUpdatedAt = async (petId: string) => {
  const { data, error, status } = await supabase.from("pets").select("updated_at").eq("id", petId).single<UpdatedRow>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return data.updated_at;
};

/** 写真のほかを登録する。写真の置き場所はペットのメンバーしか使えないので、写真は登録のあとに保存する */
export const createPet = async (pet: Pet): Promise<Pet> => {
  // 登録した行を .select() で返してもらうと、まだ持ち主になっていないので、RLS のエラーになる
  const { error, status } = await supabase.from("pets").insert({ id: pet.id, ...toValues(pet) });

  if (error && error.code !== duplicateIdCode) {
    throw createRequestError(status === 0, error);
  }

  // もうあるのは、前に押したときに登録はできて、返事だけが届かなかったとき。同じペットを2匹にせず、今の入力に合わせる
  const updatedAt = error ? await updateRow(pet.id, toValues(pet)) : await fetchUpdatedAt(pet.id);

  return { ...pet, photo: null, updatedAt };
};

/** 編集を保存する。写真は、変えたときだけ送る */
export const updatePet = async (pet: Pet, previousPhoto: ImageSourcePropType | null): Promise<Pet> => {
  const isPhotoChanged = getPhotoUri(pet.photo) !== getPhotoUri(previousPhoto);

  if (isPhotoChanged && pet.photo !== null) {
    const location = getPhotoLocation(pet.id);
    const photo = await saveProfilePhoto(location, pet.photo);
    const updatedAt = await updateRow(pet.id, { ...toValues(pet), photo_path: location.path });

    return { ...pet, photo, updatedAt };
  }

  await updateRow(pet.id, toValues(pet));

  // 手元の写真は古いかもしれない。updatedAt を空にして、次に開いたときに読み直す
  return { ...pet, updatedAt: null };
};

/** 写真も記録も、すべて消す */
export const deletePet = async (petId: string) => {
  // ペットを先に消すとメンバーではなくなり、写真を消せなくなる
  await deletePhotoFolder("pets", petId);

  const { error, status } = await supabase.from("pets").delete().eq("id", petId);

  if (error) {
    throw createRequestError(status === 0, error);
  }
};

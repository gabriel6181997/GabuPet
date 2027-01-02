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

/** フォームで直せる項目 */
type PetDetails = Omit<Pet, "id" | "photo" | "updatedAt">;

// 同じ ID の行がもうあるときのエラー
const duplicateIdCode = "23505";

const petColumns =
  "id, species, name, sex, breed, breed_other, birth_date, coat_color, microchip_number, photo_path, updated_at";

const getPhotoLocation = (petId: string) => {
  return { bucket: "pets", path: `${petId}/photo.jpg` } as const;
};

const toValues = (pet: PetDetails) => {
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

const toDetails = (row: PetRow): PetDetails => {
  return {
    species: row.species,
    name: row.name,
    sex: row.sex,
    breed: row.breed,
    breedOther: row.breed_other,
    birthDate: row.birth_date,
    coatColor: row.coat_color,
    microchipNumber: row.microchip_number,
  };
};

const toPet = async (row: PetRow, cached: Pet | undefined): Promise<Pet> => {
  const pet: Pet = { id: row.id, ...toDetails(row), photo: null, updatedAt: row.updated_at };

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
    .select(petColumns)
    .single<PetRow>();

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return data;
};

/** ペットの写真を保存する。変わった項目だけを返す */
export const savePetPhoto = async (petId: string, photo: ImageSourcePropType): Promise<Partial<Pet>> => {
  const location = getPhotoLocation(petId);
  const savedPhoto = await saveProfilePhoto(location, photo);
  const row = await updateRow(petId, { photo_path: location.path });

  return { photo: savedPhoto, updatedAt: row.updated_at };
};

/** 写真のほかを登録する。写真の置き場所はペットのメンバーしか使えないので、写真は登録のあとに保存する */
export const createPet = async (pet: Pet): Promise<Pet> => {
  // 登録した行を .select() で返してもらうと、まだ持ち主になっていないので、RLS のエラーになる
  const { error, status } = await supabase.from("pets").insert({ id: pet.id, ...toValues(pet) });

  if (error && error.code !== duplicateIdCode) {
    throw createRequestError(status === 0, error);
  }

  // もうあるのは、前に押したときに登録はできて、返事だけが届かなかったとき。同じペットを2匹にせず、今の入力に合わせる
  if (error) {
    await updateRow(pet.id, toValues(pet));
  }

  // 登録できたあとに updatedAt を読みに行くと、それだけ失敗したときに、登録できなかったことになってしまう。
  // 空のままにし、次に開いたときに読む
  return { ...pet, photo: null, updatedAt: null };
};

/** previousPets のどれかと違う項目だけを取り出す */
const getChangedValues = (pet: Pet, previousPets: readonly Pet[]): Partial<PetRow> => {
  const values = toValues(pet);
  const previousValues = previousPets.map(toValues);

  const isChanged = (column: keyof typeof values) => {
    return previousValues.some((previous) => {
      return previous[column] !== values[column];
    });
  };

  const changedEntries = Object.entries(values).filter(([column]) => {
    return isChanged(column as keyof typeof values);
  });

  // 種類と猫種・犬種は組み合わせが決まっている。1つだけ送ると、ほかの端末で直したものと合わなくなる
  const breedValues =
    isChanged("species") || isChanged("breed") || isChanged("breed_other")
      ? { species: values.species, breed: values.breed, breed_other: values.breed_other }
      : {};

  return { ...Object.fromEntries(changedEntries), ...breedValues };
};

/**
 * 編集を保存する。ほかの端末で直した名前などを古い内容に戻さないように、変えた項目だけを送る。写真も、変えたときだけ送る。
 * previousPets には、画面を開いたときのペットと、その画面から保存しようとして失敗した内容を渡す。
 * 失敗した保存は、返事が届かなかっただけで、サーバーには届いていることがある。入力を元に戻したときも送り直すため。
 * 手元のペットに入れる項目だけを返す
 */
export const updatePet = async (pet: Pet, previousPets: readonly Pet[]): Promise<Partial<Pet>> => {
  const values = getChangedValues(pet, previousPets);
  const isPhotoChanged = previousPets.some((previous) => {
    return getPhotoUri(previous.photo) !== getPhotoUri(pet.photo);
  });

  if (isPhotoChanged && pet.photo !== null) {
    const location = getPhotoLocation(pet.id);
    const photo = await saveProfilePhoto(location, pet.photo);
    const row = await updateRow(pet.id, { ...values, photo_path: location.path });

    return { ...toDetails(row), photo, updatedAt: row.updated_at };
  }

  // 手元の写真は古いかもしれない。updatedAt を空にして、次に開いたときに読み直す
  if (Object.keys(values).length === 0) {
    return { updatedAt: null };
  }

  return { ...toDetails(await updateRow(pet.id, values)), updatedAt: null };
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

import { type SupabaseClient } from "@supabase/supabase-js";

import { deletePhotoFolder } from "./delete-photo-folder.ts";

/** その人だけが持ち主のペット。ほかにも持ち主がいるペットは、残った人のために消さない */
const fetchSoleOwnedPetIds = async (admin: SupabaseClient, userId: string): Promise<string[]> => {
  const owned = await admin.from("pet_members").select("pet_id").eq("user_id", userId).eq("role", "owner");

  if (owned.error) {
    throw owned.error;
  }

  const petIds = owned.data.map((row) => {
    return row.pet_id as string;
  });

  if (petIds.length === 0) {
    return [];
  }

  const others = await admin
    .from("pet_members")
    .select("pet_id")
    .in("pet_id", petIds)
    .eq("role", "owner")
    .neq("user_id", userId);

  if (others.error) {
    throw others.error;
  }

  const sharedPetIds = new Set(
    others.data.map((row) => {
      return row.pet_id as string;
    }),
  );

  return petIds.filter((petId) => {
    return !sharedPetIds.has(petId);
  });
};

/**
 * 写真 → ペット → アカウントの順に消す。
 * 写真はペットの行と一緒には消えない。先にペットを消すと、途中で失敗したときに、どの写真を消せばよいかわからなくなる
 */
export const deleteAccount = async (admin: SupabaseClient, userId: string) => {
  const petIds = await fetchSoleOwnedPetIds(admin, userId);

  // photo_path などの列は本人が書き換えられる。他人の写真を消さないように、列は見ずに、フォルダーの中を調べて消す
  for (const petId of petIds) {
    await deletePhotoFolder(admin, "pets", petId);
  }

  await deletePhotoFolder(admin, "avatars", userId);

  if (petIds.length > 0) {
    const { error } = await admin.from("pets").delete().in("id", petIds);

    if (error) {
      throw error;
    }
  }

  // 飼い主・通知の設定・同意の記録なども、データベースが一緒に消す
  const { error } = await admin.auth.admin.deleteUser(userId);

  // もういないのは、前に呼んだときに消せていて、返事だけが届かなかったとき
  if (error && error.code !== "user_not_found") {
    throw error;
  }
};

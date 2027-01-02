import { type SupabaseClient } from "@supabase/supabase-js";

/** フォルダーの中の写真を、下のフォルダーも含めてすべて消す。アプリの src/photos/photo-storage.ts と同じ消し方 */
export const deletePhotoFolder = async (
  admin: SupabaseClient,
  bucket: "avatars" | "pets",
  folder: string,
): Promise<void> => {
  const storage = admin.storage.from(bucket);
  // 一度に消せる数（1000）までを読む。消したあとに残りを読み直すので、それより多くても消し切れる
  const { data, error } = await storage.list(folder, { limit: 1000 });

  if (error) {
    throw error;
  }

  const photoPaths: string[] = [];

  for (const entry of data) {
    const path = `${folder}/${entry.name}`;

    // フォルダーには ID がない
    if (entry.id === null) {
      await deletePhotoFolder(admin, bucket, path);
    } else {
      photoPaths.push(path);
    }
  }

  if (photoPaths.length === 0) {
    return;
  }

  const removed = await storage.remove(photoPaths);

  if (removed.error) {
    throw removed.error;
  }

  // 消せた数が足りないまま読み直すと、同じ写真を読み続けて終わらなくなる
  if (removed.data.length < photoPaths.length) {
    throw new Error("消せない写真があります");
  }

  await deletePhotoFolder(admin, bucket, folder);
};

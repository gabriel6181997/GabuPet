import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";
import { getLatestDate, parseTimestamp } from "@/utils/time";

type UpdatedRow = { updated_at: string };

/** 自分のデータを、サーバーに最後に保存した日時。まだ何も保存していなければ null。記録をつないだら、その表も足す */
export const fetchLastSavedAt = async (userId: string) => {
  const results = await Promise.all([
    supabase.from("profiles").select("updated_at").eq("id", userId).overrideTypes<UpdatedRow[], { merge: false }>(),
    supabase
      .from("pets")
      .select("updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .overrideTypes<UpdatedRow[], { merge: false }>(),
  ]);

  return getLatestDate(
    results.flatMap(({ data, error, status }) => {
      if (error) {
        throw createRequestError(status === 0, error);
      }

      return data.map((row) => {
        return parseTimestamp(row.updated_at);
      });
    }),
  );
};

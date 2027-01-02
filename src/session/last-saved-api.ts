import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";
import { getLatestDate, parseTimestamp } from "@/utils/time";

type UpdatedRow = { updated_at: string };

/** サーバーにつないだ記録の表。つないだら足す */
const recordTables = [
  "weights",
  "groomings",
  "preventives",
  "preventive_doses",
  "treatments",
  "treatment_schedules",
  "treatment_doses",
  "vaccinations",
  "vet_notes",
  "vet_note_questions",
  "condition_logs",
  "vet_visits",
  "vet_visit_tests",
];

/**
 * 自分のデータを、サーバーに最後に保存した日時。まだ何も保存していなければ null。
 * 記録の表は、必ずペットで絞る。絞らないと、ほかの人の行まで1つずつ調べることになって遅い
 */
export const fetchLastSavedAt = async (userId: string, petIds: readonly string[]): Promise<string | null> => {
  const results = await Promise.all([
    supabase.from("profiles").select("updated_at").eq("id", userId).overrideTypes<UpdatedRow[], { merge: false }>(),
    supabase
      .from("notification_settings")
      .select("updated_at")
      .eq("user_id", userId)
      .overrideTypes<UpdatedRow[], { merge: false }>(),
    supabase
      .from("pets")
      .select("updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .overrideTypes<UpdatedRow[], { merge: false }>(),
    ...recordTables.map((table) => {
      return supabase
        .from(table)
        .select("updated_at")
        .in("pet_id", petIds)
        .order("updated_at", { ascending: false })
        .limit(1)
        .overrideTypes<UpdatedRow[], { merge: false }>();
    }),
  ]);

  const latest = getLatestDate(
    results.flatMap(({ data, error, status }) => {
      if (error) {
        throw createRequestError(status === 0, error);
      }

      return data.map((row) => {
        return parseTimestamp(row.updated_at);
      });
    }),
  );

  return latest && latest.toISOString();
};

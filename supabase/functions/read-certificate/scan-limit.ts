import { type SupabaseClient } from "@supabase/supabase-js";

const maxScansPerDay = 30;

const dayMs = 24 * 60 * 60 * 1000;

/**
 * AI に送る前に、読み取った記録を1件つける。この24時間に読み取りすぎているときは、記録をつけずに null を返す。
 * 先に数えると、同時に何度も呼ばれたときに、どれも上限の前と見て通してしまう
 */
export const reserveScan = async (admin: SupabaseClient, userId: string): Promise<string | null> => {
  const scanId = crypto.randomUUID();
  const inserted = await admin.from("certificate_scans").insert({ id: scanId, user_id: userId });

  if (inserted.error) {
    throw inserted.error;
  }

  const { count, error } = await admin
    .from("certificate_scans")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gt("scanned_at", new Date(Date.now() - dayMs).toISOString());

  if (error || count === null) {
    await cancelScan(admin, scanId);
    throw error ?? new Error("読み取った回数を数えられませんでした");
  }

  if (count > maxScansPerDay) {
    await cancelScan(admin, scanId);

    return null;
  }

  return scanId;
};

/** AI につながらなかった分は、回数に入れない。記録を消せなくても、1回多く数えるだけなので先へ進む */
export const cancelScan = async (admin: SupabaseClient, scanId: string) => {
  const { error } = await admin.from("certificate_scans").delete().eq("id", scanId);

  if (error) {
    console.error("読み取った記録を消せませんでした", error);
  }
};

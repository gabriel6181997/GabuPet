import { type SupabaseClient } from "@supabase/supabase-js";

const maxRequestsPerHour = 5;

const hourMs = 60 * 60 * 1000;

/**
 * 送る前に、送った記録を1件つける。この1時間に送りすぎているときは、記録をつけずに null を返す。
 * 先に数えると、同時に何度も呼ばれたときに、どれも上限の前と見て通してしまう
 */
export const reserveContactRequest = async (admin: SupabaseClient, userId: string): Promise<string | null> => {
  const inserted = await admin.from("contact_requests").insert({ user_id: userId }).select("id").single();

  if (inserted.error) {
    throw inserted.error;
  }

  const requestId = inserted.data.id as string;

  const { count, error } = await admin
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gt("sent_at", new Date(Date.now() - hourMs).toISOString());

  if (error || count === null) {
    await cancelContactRequest(admin, requestId);
    throw error ?? new Error("送った回数を数えられませんでした");
  }

  if (count > maxRequestsPerHour) {
    await cancelContactRequest(admin, requestId);

    return null;
  }

  return requestId;
};

/** 送れなかった分は、回数に入れない。記録を消せなくても、1回多く数えるだけなので先へ進む */
export const cancelContactRequest = async (admin: SupabaseClient, requestId: string) => {
  const { error } = await admin.from("contact_requests").delete().eq("id", requestId);

  if (error) {
    console.error("送った記録を消せませんでした", error);
  }
};

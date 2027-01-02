import { type SupabaseClient } from "@supabase/supabase-js";

const maxRequestsPerHour = 5;

const hourMs = 60 * 60 * 1000;

const dayMs = 24 * hourMs;

// 同じ ID がもうあるときに、Postgres が返す番号
const uniqueViolation = "23505";

type Reservation = {
  requestId: string;
  /** 返事だけが届かず、同じ中身がもう一度送られてきたか。前につけた記録を使い、回数には数えない */
  isResend: boolean;
};

/** ハッシュの前半を、記録の ID の形にする */
const toRequestId = (hash: string) => {
  return hash.slice(0, 32).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
};

/** 記録をつける。同じ中身の記録がもうあれば、送り直しとみなす */
const saveRequest = async (admin: SupabaseClient, userId: string, requestId: string): Promise<boolean> => {
  const inserted = await admin.from("contact_requests").insert({ id: requestId, user_id: userId });

  if (!inserted.error) {
    return false;
  }

  if (inserted.error.code !== uniqueViolation) {
    throw inserted.error;
  }

  // Resend が同じメールと見分けるのは24時間まで。それより前の記録なら、新しいお問い合わせとして数え直す
  const now = Date.now();
  const renewed = await admin
    .from("contact_requests")
    .update({ sent_at: new Date(now).toISOString() })
    .eq("id", requestId)
    .lt("sent_at", new Date(now - dayMs).toISOString())
    .select("id");

  if (renewed.error) {
    throw renewed.error;
  }

  return renewed.data.length === 0;
};

/**
 * 送る前に、送った記録を1件つける。この1時間に送りすぎているときは、記録をつけずに null を返す。
 * 先に数えると、同時に何度も呼ばれたときに、どれも上限の前と見て通してしまう
 */
export const reserveContactRequest = async (
  admin: SupabaseClient,
  userId: string,
  contentHash: string,
): Promise<Reservation | null> => {
  const requestId = toRequestId(contentHash);
  const isResend = await saveRequest(admin, userId, requestId);

  const { count, error } = await admin
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gt("sent_at", new Date(Date.now() - hourMs).toISOString());

  const isOverLimit = count !== null && count > maxRequestsPerHour;

  // 送り直しでは、前に届いた分の記録を消さない
  if ((error || count === null || isOverLimit) && !isResend) {
    await cancelContactRequest(admin, requestId);
  }

  if (error || count === null) {
    throw error ?? new Error("送った回数を数えられませんでした");
  }

  return isOverLimit ? null : { requestId, isResend };
};

/** 送れなかった分は、回数に入れない。記録を消せなくても、1回多く数えるだけなので先へ進む */
export const cancelContactRequest = async (admin: SupabaseClient, requestId: string) => {
  const { error } = await admin.from("contact_requests").delete().eq("id", requestId);

  if (error) {
    console.error("送った記録を消せませんでした", error);
  }
};

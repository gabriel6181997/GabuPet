import { type SupabaseClient } from "@supabase/supabase-js";

import { type ContactEmailOptions, createContactEmail } from "./contact-email.ts";
import { reserveContactRequest } from "./contact-limit.ts";
import { createHash } from "./create-hash.ts";
import { createSummary } from "./create-summary.ts";
import { sendEmail } from "./send-email.ts";

/**
 * 回数に数え、件名を要約して、メールを送る。この1時間に送りすぎているときは、送らずに false を返す。
 * メールを送れなくても、数えた回数は取り消さない。取り消すと、失敗が続く間、上限を超えて AI の料金がかかる。
 * 同じ中身の送り直しは数えないので、送れなかった人も、もう一度押せば送れる
 */
export const sendContact = async (
  admin: SupabaseClient,
  options: Omit<ContactEmailOptions, "summary">,
): Promise<boolean> => {
  const contentHash = await createHash(JSON.stringify([options.userId, options.replyTo, options.request]));
  const reservation = await reserveContactRequest(admin, options.userId, contentHash);

  if (reservation === null) {
    return false;
  }

  // 上限を超えた分まで AI に送らないように、数えたあとで要約する。
  // 送り直しは回数に数えないので、何度送られても AI の料金がかからないように、要約しない
  const summary = reservation.isResend ? null : await createSummary(options.request.message);

  await sendEmail(createContactEmail({ ...options, summary }), contentHash);

  return true;
};

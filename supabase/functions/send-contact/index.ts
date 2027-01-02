import "@supabase/functions-js/edge-runtime.d.ts";

import { withSupabase } from "@supabase/server";

import { createContactEmail } from "./contact-email.ts";
import { cancelContactRequest, reserveContactRequest } from "./contact-limit.ts";
import { contactRequestSchema } from "./contact-request.ts";
import { createHash } from "./create-hash.ts";
import { createSummary } from "./create-summary.ts";
import { sendEmail } from "./send-email.ts";

/** お問い合わせを、運営者のメールに送る。内容は保存せず、送った日時だけを残す */
export default {
  fetch: withSupabase({ auth: "user" }, async (request, context) => {
    const userId = context.userClaims?.id;

    if (!userId) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json().catch(() => {
      return null;
    });
    const contact = contactRequestSchema.safeParse(body);

    if (!contact.success) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }

    const admin = context.supabaseAdmin;
    // 送れなかったときに消す記録
    let newRequestId: string | null = null;

    try {
      const to = Deno.env.get("CONTACT_TO_EMAIL");

      if (!to) {
        throw new Error("CONTACT_TO_EMAIL がありません");
      }

      // ログインの情報に入っているアドレスは、ほかの端末で変える前のものかもしれないので、読み直す
      const { data, error } = await admin.auth.admin.getUserById(userId);

      if (error) {
        throw error;
      }

      // メールアドレスがない人では、空の文字になる
      const replyTo = data.user.email || contact.data.replyEmail;

      if (!replyTo) {
        return Response.json({ error: "invalid" }, { status: 400 });
      }

      const contentHash = await createHash(JSON.stringify([userId, replyTo, contact.data]));
      const reservation = await reserveContactRequest(admin, userId, contentHash);

      if (reservation === null) {
        return Response.json({ error: "limit" }, { status: 429 });
      }

      if (!reservation.isResend) {
        newRequestId = reservation.requestId;
      }

      // 上限を超えた分まで AI に送らないように、数えたあとで要約する。
      // 送り直しは回数に数えないので、何度送られても AI の料金がかからないように、要約しない
      const summary = reservation.isResend ? null : await createSummary(contact.data.message);

      await sendEmail(createContactEmail({ request: contact.data, userId, to, replyTo, summary }), contentHash);
    } catch (error) {
      console.error("お問い合わせを送れませんでした", error);

      if (newRequestId !== null) {
        await cancelContactRequest(admin, newRequestId);
      }

      return Response.json({ error: "failed" }, { status: 500 });
    }

    return Response.json({ isSent: true });
  }),
};

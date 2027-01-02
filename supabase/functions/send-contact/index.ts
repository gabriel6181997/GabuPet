import "@supabase/functions-js/edge-runtime.d.ts";

import { withSupabase } from "@supabase/server";

import { createContactEmail } from "./contact-email.ts";
import { cancelContactRequest, reserveContactRequest } from "./contact-limit.ts";
import { contactRequestSchema } from "./contact-request.ts";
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
    let requestId: string | null = null;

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

      requestId = await reserveContactRequest(admin, userId);

      if (requestId === null) {
        return Response.json({ error: "limit" }, { status: 429 });
      }

      // 上限を超えた分まで AI に送らないように、数えたあとで要約する
      const summary = await createSummary(contact.data.message);

      await sendEmail(
        createContactEmail({ request: contact.data, userId, to, replyTo, summary }),
        JSON.stringify([userId, replyTo, contact.data]),
      );
    } catch (error) {
      console.error("お問い合わせを送れませんでした", error);

      if (requestId !== null) {
        await cancelContactRequest(admin, requestId);
      }

      return Response.json({ error: "failed" }, { status: 500 });
    }

    return Response.json({ isSent: true });
  }),
};

import "@supabase/functions-js/edge-runtime.d.ts";

import { withSupabase } from "@supabase/server";

import { toCertificateReading } from "./certificate-reading.ts";
import { isUnreadError, readPhoto } from "./read-photo.ts";
import { cancelScan, reserveScan } from "./scan-limit.ts";
import { scanRequestSchema } from "./scan-request.ts";

/** ワクチン接種証明書の写真を AI で読み取る。写真も読み取った中身も保存せず、読み取った日時だけを残す */
export default {
  fetch: withSupabase({ auth: "user" }, async (request, context) => {
    const userId = context.userClaims?.id;

    if (!userId) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json().catch(() => {
      return null;
    });
    const scan = scanRequestSchema.safeParse(body);

    if (!scan.success) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }

    const admin = context.supabaseAdmin;
    let scanId: string | null = null;

    try {
      const apiKey = Deno.env.get("ANTHROPIC_API_KEY");

      if (!apiKey) {
        throw new Error("ANTHROPIC_API_KEY がありません");
      }

      scanId = await reserveScan(admin, userId);

      if (scanId === null) {
        return Response.json({ error: "limit" }, { status: 429 });
      }

      const text = await readPhoto(scan.data.photo, apiKey);

      return Response.json({ reading: toCertificateReading(text, scan.data.species) });
    } catch (error) {
      console.error("証明書を読み取れませんでした", error);

      if (scanId !== null && isUnreadError(error)) {
        await cancelScan(admin, scanId);
      }

      return Response.json({ error: "failed" }, { status: 500 });
    }
  }),
};

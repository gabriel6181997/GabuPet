import "@supabase/functions-js/edge-runtime.d.ts";

import { withSupabase } from "@supabase/server";

import { deleteAccount } from "./delete-account.ts";

/** 退会する。消すのは、いつも呼んだ本人のアカウント。だれを消すかは、ログインの情報だけで決め、アプリからは受け取らない */
export default {
  fetch: withSupabase({ auth: "user" }, async (_request, context) => {
    const userId = context.userClaims?.id;

    if (!userId) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }

    try {
      await deleteAccount(context.supabaseAdmin, userId);
    } catch (error) {
      // 途中まで消していても、もう一度呼べば続きから消せる
      console.error("退会の処理に失敗しました", error);

      return Response.json({ error: "failed" }, { status: 500 });
    }

    return Response.json({ isDeleted: true });
  }),
};

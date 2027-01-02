import assert from "node:assert/strict";

import { type SupabaseClient } from "@supabase/supabase-js";

import { type ContactRequest } from "./contact-request.ts";
import { sendContact } from "./send-contact.ts";

// メールと AI は仮の返事にする。本物の鍵は使わず、外にはつながらない
Deno.env.set("RESEND_API_KEY", "test-key");
Deno.env.set("ANTHROPIC_API_KEY", "test-key");
Deno.env.delete("RESEND_API_URL");
Deno.env.delete("ANTHROPIC_BASE_URL");

type Row = { id: string; user_id: string; sent_at: string };

/** contact_requests の代わり。contact-limit.ts が使う分だけを用意する */
const createFakeAdmin = (rows: Row[]) => {
  const table = {
    insert: (values: { id: string; user_id: string }) => {
      const isDuplicate = rows.some((row) => {
        return row.id === values.id;
      });

      if (!isDuplicate) {
        rows.push({ ...values, sent_at: new Date().toISOString() });
      }

      return Promise.resolve({ error: isDuplicate ? { code: "23505" } : null });
    },
    update: (values: { sent_at: string }) => {
      return {
        eq: (_idColumn: string, id: string) => {
          return {
            lt: (_sentAtColumn: string, before: string) => {
              return {
                select: () => {
                  const data = rows.filter((row) => {
                    return row.id === id && row.sent_at < before;
                  });

                  data.forEach((row) => {
                    row.sent_at = values.sent_at;
                  });

                  return Promise.resolve({ data, error: null });
                },
              };
            },
          };
        },
      };
    },
    select: () => {
      return {
        eq: (_userIdColumn: string, userId: string) => {
          return {
            gt: (_sentAtColumn: string, after: string) => {
              const { length: count } = rows.filter((row) => {
                return row.user_id === userId && row.sent_at > after;
              });

              return Promise.resolve({ count, error: null });
            },
          };
        },
      };
    },
    delete: () => {
      return {
        eq: (_idColumn: string, id: string) => {
          const index = rows.findIndex((row) => {
            return row.id === id;
          });

          if (index !== -1) {
            rows.splice(index, 1);
          }

          return Promise.resolve({ error: null });
        },
      };
    },
  };

  return {
    from: (name: string) => {
      assert.equal(name, "contact_requests");

      return table;
    },
  } as unknown as SupabaseClient;
};

type SentEmail = { subject: string; idempotencyKey: string | null };

/** 通信を仮の返事に替えて、1人の利用者が使うところを用意する */
const setUp = () => {
  const rows: Row[] = [];
  const admin = createFakeAdmin(rows);
  const calls = { summaries: 0, emails: [] as SentEmail[] };
  const resend = { isDown: false };

  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);

    if (request.url === "https://api.anthropic.com/v1/messages") {
      calls.summaries += 1;

      return Response.json({
        id: "msg_test",
        type: "message",
        role: "assistant",
        model: "claude-haiku-5-5",
        content: [{ type: "text", text: "AIの要約" }],
        stop_reason: "end_turn",
        stop_sequence: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      });
    }

    if (request.url === "https://api.resend.com/emails") {
      const { subject } = (await request.json()) as { subject: string };
      calls.emails.push({ subject, idempotencyKey: request.headers.get("Idempotency-Key") });

      return resend.isDown ? new Response("down", { status: 503 }) : Response.json({ id: "email-1" });
    }

    throw new Error(`テストの中では通信できません：${request.url}`);
  };

  const send = (message: string) => {
    const request: ContactRequest = {
      topic: "bug",
      message,
      screenshots: [],
      replyEmail: null,
      appVersion: "1.0.0",
      device: "iPhone",
    };

    return sendContact(admin, { request, userId: "user-1", to: "to@example.com", replyTo: "from@example.com" });
  };

  return { rows, calls, resend, send };
};

Deno.test("5件目までは送り、6件目は AI もメールも動かさない", async () => {
  const { rows, calls, send } = setUp();

  for (const number of [1, 2, 3, 4, 5]) {
    assert.equal(await send(`内容${number}`), true);
  }

  assert.equal(await send("内容6"), false);
  assert.equal(calls.summaries, 5);
  assert.equal(calls.emails.length, 5);
  // 断った分は記録に残さない。残すと、上限が解けるのが遅れる
  assert.equal(rows.length, 5);
});

Deno.test("メールを送れなくても回数に数え、上限を超えて AI を動かさない", async () => {
  const { calls, resend, send } = setUp();
  resend.isDown = true;

  for (const number of [1, 2, 3, 4, 5]) {
    await assert.rejects(send(`内容${number}`));
  }

  assert.equal(await send("内容6"), false);
  assert.equal(calls.summaries, 5);
});

Deno.test("送れなかった内容は、上限まで送ったあとでも、もう一度押せば送れる。AI は動かさない", async () => {
  const { rows, calls, resend, send } = setUp();
  resend.isDown = true;

  for (const number of [1, 2, 3, 4, 5]) {
    await assert.rejects(send(`内容${number}`));
  }

  resend.isDown = false;

  assert.equal(await send("内容1"), true);
  assert.equal(calls.summaries, 5);
  assert.equal(rows.length, 5);
  // 要約の代わりに、内容の冒頭が件名になる
  assert.equal(calls.emails.at(-1)?.subject, "【うまく動かない】内容1");
  // 1回目が実は届いていたときに2通にならないように、同じキーで送る
  assert.equal(calls.emails.at(-1)?.idempotencyKey, calls.emails[0].idempotencyKey);
});

Deno.test("24時間を過ぎた同じ内容は、新しいお問い合わせとして数え直す", async () => {
  const { rows, calls, send } = setUp();

  await send("内容1");
  rows[0].sent_at = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();

  assert.equal(await send("内容1"), true);
  assert.equal(calls.summaries, 2);
  assert.ok(Date.now() - Date.parse(rows[0].sent_at) < 60 * 1000);
});

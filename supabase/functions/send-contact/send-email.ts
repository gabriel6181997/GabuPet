import { type Email } from "./contact-email.ts";

// Macの中で試すときだけ、RESEND_API_URL で送り先を替える。メールを外に送らずに、中身を確かめられる
const defaultApiUrl = "https://api.resend.com";

const timeoutMs = 30_000;

/** 同じキーで、中身の違うメールを送ろうとしたか。1通目がもう届いているときに、Resend がこう返す */
const isAlreadySent = (status: number, body: string) => {
  return status === 409 && body.includes("invalid_idempotent_request");
};

/**
 * Resend でメールを送る。
 * idempotencyKey は、利用者が送ってきた中身から作る。件名の要約は作るたびに変わるので、メールの中身では、同じお問い合わせかどうかを見分けられない
 */
export const sendEmail = async (email: Email, idempotencyKey: string) => {
  const apiKey = Deno.env.get("RESEND_API_KEY");

  if (!apiKey) {
    throw new Error("RESEND_API_KEY がありません");
  }

  const response = await fetch(`${Deno.env.get("RESEND_API_URL") ?? defaultApiUrl}/emails`, {
    method: "POST",
    headers: new Headers([
      ["Authorization", `Bearer ${apiKey}`],
      ["Content-Type", "application/json"],
      // 送れたのに返事だけが届かず、もう一度押されたときに、同じメールを2通送らない（24時間以内）
      ["Idempotency-Key", idempotencyKey],
      // ないと断られる
      ["User-Agent", "gabupet-send-contact"],
    ]),
    body: JSON.stringify(email),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const body = await response.text();

  if (!response.ok && !isAlreadySent(response.status, body)) {
    throw new Error(`Resend に断られました（${response.status}）：${body}`);
  }
};

import { type ContactRequest } from "./contact-request.ts";

/** Resend に渡すメール。項目名は Resend の決まりに合わせる */
export type Email = {
  from: string;
  to: string;
  reply_to: string;
  subject: string;
  text: string;
  attachments: { filename: string; content: string }[];
};

const topicLabels = {
  bug: "うまく動かない",
  feedback: "ご意見・ご要望",
  account: "アカウント・データについて",
  other: "その他",
} as const;

const subjectLength = 30;

/** 要約できなかったときに件名に入れる、内容の冒頭。改行は空白にする */
const getBeginning = (message: string) => {
  const characters = Array.from(message.replace(/\s+/g, " "));

  return characters.length > subjectLength ? `${characters.slice(0, subjectLength).join("")}…` : characters.join("");
};

export type ContactEmailOptions = {
  request: ContactRequest;
  userId: string;
  to: string;
  replyTo: string;
  /** 内容の要約。作れなかったときは null */
  summary: string | null;
};

/**
 * 運営者に届くメールを作る。Gmail で「返信」を押すと、利用者に届く。
 * 利用者が書いた文章を HTML として読ませないように、文字だけのメールにする
 */
export const createContactEmail = (options: ContactEmailOptions): Email => {
  const { request, userId, to, replyTo } = options;
  const topic = topicLabels[request.topic];

  return {
    from: "GabuPet <no-reply@mail.gabupet.com>",
    to,
    reply_to: replyTo,
    subject: `【${topic}】${options.summary ?? getBeginning(request.message)}`,
    text: [
      request.message,
      "",
      "――――――――――",
      `種類：${topic}`,
      `返信先：${replyTo}`,
      `アプリのバージョン：${request.appVersion}`,
      `端末：${request.device}`,
      `利用者のID：${userId}`,
      `スクリーンショット：${request.screenshots.length}枚`,
    ].join("\n"),
    attachments: request.screenshots.map((content, index) => {
      return { filename: `screenshot-${index + 1}.jpg`, content };
    }),
  };
};

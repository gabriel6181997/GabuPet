import { z } from "zod";

// アプリで縮めた写真は、1枚で1MBもない。大きすぎるものを送りつけられても、メールにしない
const maxScreenshotLength = 4_000_000;

/** アプリから届くお問い合わせ。アプリを通さずに呼ばれることもあるので、ここでも確かめる */
export const contactRequestSchema = z.object({
  topic: z.enum(["bug", "feedback", "account", "other"]),
  message: z.string().trim().min(1).max(5000),
  /** JPEG を Base64 の文字にしたもの。JPEG は、必ずこの文字から始まる */
  screenshots: z.array(z.string().startsWith("/9j/").max(maxScreenshotLength)).max(3),
  /** アカウントにメールアドレスがない人の返信先 */
  replyEmail: z.email().nullable(),
  appVersion: z.string().max(50),
  device: z.string().max(200),
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;

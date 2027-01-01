import { z } from "zod";

import { emailSchema as baseEmailSchema } from "./auth-schemas";
import { ownerNameSchema } from "./owner-schema";

// Supabase は小文字にして保存する。そろえないと、保存したあとも変えたことになってしまう
const emailSchema = baseEmailSchema.transform((email) => {
  return email.toLowerCase();
});

// z.union で「空か、メールアドレス」と書くと、形が違うときに zod の英語の文がそのまま出る
const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .refine((email) => {
    return email === "" || emailSchema.safeParse(email).success;
  }, "validation.email");

/**
 * アカウントの画面（26）の入力欄。
 * もともとメールアドレスがない人（LINE でログインした人）は、空のままでも名前を保存できる
 */
export const createAccountSchema = (hasEmail: boolean) => {
  return ownerNameSchema.extend({ email: hasEmail ? emailSchema : optionalEmailSchema });
};

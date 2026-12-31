import { z } from "zod";

import { emailSchema } from "./auth-schemas";
import { ownerNameSchema } from "./owner-schema";

/**
 * アカウントの画面（26）の入力欄。
 * もともとメールアドレスがない人（LINE でログインした人）は、空のままでも名前を保存できる
 */
export const createAccountSchema = (hasEmail: boolean) => {
  return ownerNameSchema.extend({ email: hasEmail ? emailSchema : z.union([z.literal(""), emailSchema]) });
};

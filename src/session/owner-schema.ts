import { z } from "zod";

/** 飼い主の名前。名前の画面とアカウントの画面で使う */
export const ownerNameSchema = z.object({ name: z.string().trim().min(1, "validation.required") });

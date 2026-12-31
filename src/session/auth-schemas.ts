import { z } from "zod";

export const emailSchema = z.string().trim().min(1, "validation.required").pipe(z.email("validation.email"));

/** 8文字以上で、英字と数字の両方を含む */
const newPassword = z
  .string()
  .min(1, "validation.required")
  .regex(/^(?=.*[A-Za-z])(?=.*[0-9]).{8,}$/, "auth.passwordRule");

const code = z
  .string()
  .min(1, "validation.required")
  .regex(/^[0-9]{6}$/, "validation.code");

export const signUpSchema = z.object({ email: emailSchema, password: newPassword });

// ログインでは、パスワードの決まりは確かめない。決まりを変える前に登録した人が、ログインできなくなるため
export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "validation.required") });

export const resetPasswordSchema = z.object({ email: emailSchema });

export const verifySchema = z.object({ code });

export const newPasswordSchema = z.object({ code, password: newPassword });

/** 確認コードの欄に、数字以外（コピーした空白など）が入らないようにする */
export const formatCode = (text: string) => {
  return text
    .normalize("NFKC")
    .replace(/[^0-9]/g, "")
    .slice(0, 6);
};

import { type FieldError } from "react-hook-form";
import { useTranslation } from "react-i18next";

/** 入力チェックのエラーを、表示する文にする。エラーには文ではなく、翻訳ファイルのキーを入れておく */
export const useFieldError = (error: FieldError | undefined) => {
  const { t } = useTranslation();

  // キーの型は、どれか1つに合わせておく（中身はスキーマごとに違う）
  return error?.message ? t(error.message as "validation.required") : undefined;
};

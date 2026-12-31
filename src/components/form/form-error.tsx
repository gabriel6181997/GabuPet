import { type Control, type FieldValues, useFormState } from "react-hook-form";

import { ErrorMessage } from "@/components/ui/error-message";
import { useFieldError } from "@/hooks/use-field-error";

type FormErrorProps<T extends FieldValues, V> = {
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
};

/** 送信に失敗したときのお知らせ。setError("root", …) で入れた文を、ボタンの上に出す。もう一度送ると消える */
export const FormError = <T extends FieldValues, V>(props: FormErrorProps<T, V>) => {
  const { errors } = useFormState({ control: props.control });
  const message = useFieldError(errors.root);

  return message === undefined ? null : <ErrorMessage message={message} />;
};

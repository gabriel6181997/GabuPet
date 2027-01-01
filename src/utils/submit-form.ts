import { type FieldValues, type UseFormReturn } from "react-hook-form";

import { type SaveErrorKey } from "@/supabase/request-error";

/** 入力チェックを通してから保存する。失敗したときの文は root に入れ、FormError で出す */
export const submitForm = <T extends FieldValues, V extends FieldValues>(
  form: UseFormReturn<T, unknown, V>,
  onSave: (values: V) => Promise<SaveErrorKey | null>,
) => {
  void form.handleSubmit(async (values) => {
    const errorKey = await onSave(values);

    if (errorKey !== null) {
      form.setError("root", { message: errorKey });
    }
  })();
};

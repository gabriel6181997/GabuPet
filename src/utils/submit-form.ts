import { type FieldValues, type UseFormReturn } from "react-hook-form";

type SubmittableForm<T extends FieldValues, V extends FieldValues> = Pick<
  UseFormReturn<T, unknown, V>,
  "control" | "handleSubmit" | "setError"
>;

const submittingControls = new WeakSet<object>();

/**
 * 入力チェックを通してから送る。onSubmit は、失敗したら画面に出す文のキーを返す。文は root に入れ、FormError で出す。
 * キーボードの「完了」からも送れるので、送信中にもう一度呼ばれたときは何もしない
 */
export const submitForm = async <T extends FieldValues, V extends FieldValues>(
  form: SubmittableForm<T, V>,
  onSubmit: (values: V) => Promise<string | null>,
) => {
  if (submittingControls.has(form.control)) {
    return;
  }

  submittingControls.add(form.control);

  try {
    await form.handleSubmit(async (values) => {
      const errorKey = await onSubmit(values);

      if (errorKey !== null) {
        form.setError("root", { message: errorKey });
      }
    })();
  } finally {
    submittingControls.delete(form.control);
  }
};

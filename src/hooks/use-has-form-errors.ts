import { type Control, type FieldValues, useFormState } from "react-hook-form";

/** 保存を押したあと、まだ直していない欄があるか。保存に失敗したお知らせ（root）は含めない */
export const useHasFormErrors = <T extends FieldValues, V>(control: Control<T, unknown, V>) => {
  const { errors, isSubmitted } = useFormState({ control });

  return (
    isSubmitted &&
    Object.keys(errors).some((name) => {
      return name !== "root";
    })
  );
};

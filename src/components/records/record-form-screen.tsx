import { type PropsWithChildren, type ReactNode } from "react";
import { type Control, type FieldValues, useFormState } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useDeleteDialog } from "@/hooks/use-delete-dialog";
import { useHasFormErrors } from "@/hooks/use-has-form-errors";
import { type DeleteErrorKey } from "@/supabase/request-error";

type RecordFormScreenProps<T extends FieldValues, V> = PropsWithChildren<{
  title: string;
  /** V は、入力チェックを通したあとの値の型 */
  control: Control<T, unknown, V>;
  onSubmit: () => void;
  /** 渡すと編集の画面になり、下に「この記録を削除」が出る */
  onDelete?: () => Promise<DeleteErrorKey | null>;
  submitLabel?: string;
  /** 保存ボタンの下に出す補足 */
  footer?: ReactNode;
}>;

/** 記録の追加と編集に共通の枠。保存ボタンと、削除の確認を持つ。保存中と失敗の表示もここで出す */
export const RecordFormScreen = <T extends FieldValues, V>(props: RecordFormScreenProps<T, V>) => {
  const { t } = useTranslation();
  const { isSubmitting } = useFormState({ control: props.control });
  const hasErrors = useHasFormErrors(props.control);
  const isEditing = props.onDelete !== undefined;
  const deleteDialog = useDeleteDialog(async () => {
    return props.onDelete ? props.onDelete() : null;
  });

  const handleDeletePress = () => {
    deleteDialog.open();
  };

  return (
    <>
      <Screen header={<ScreenHeader title={props.title} />}>
        {props.children}
        {hasErrors && <ErrorMessage message={t("validation.form")} />}
        <FormError control={props.control} />
        <Button
          isLoading={isSubmitting}
          label={props.submitLabel ?? (isEditing ? t("common.saveChanges") : t("common.saveAction"))}
          onPress={props.onSubmit}
        />
        {props.footer}
        {isEditing && (
          <DeleteLink isDisabled={isSubmitting} label={t("vaccine.deleteRecord")} onPress={handleDeletePress} />
        )}
      </Screen>
      <ConfirmDialog
        {...deleteDialog.dialogProps}
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        title={t("dialog.deleteRecordTitle")}
        tone="danger"
      />
    </>
  );
};

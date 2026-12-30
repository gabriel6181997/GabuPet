import { type PropsWithChildren, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { ErrorMessage } from "@/components/ui/error-message";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";

type RecordFormScreenProps = PropsWithChildren<{
  title: string;
  hasErrors: boolean;
  onSubmit: () => void;
  /** 渡すと編集の画面になり、下に「この記録を削除」が出る */
  onDelete?: () => void;
  submitLabel?: string;
  /** 保存ボタンの下に出す補足 */
  footer?: ReactNode;
}>;

/** 記録の追加と編集に共通の枠。保存ボタンと、削除の確認を持つ */
export const RecordFormScreen = (props: RecordFormScreenProps) => {
  const { t } = useTranslation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const isEditing = props.onDelete !== undefined;

  const handleDeletePress = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    setIsDeleteDialogOpen(false);
    props.onDelete?.();
  };

  return (
    <>
      <Screen header={<ScreenHeader title={props.title} />}>
        {props.children}
        {props.hasErrors && <ErrorMessage message={t("validation.form")} />}
        <Button
          label={props.submitLabel ?? (isEditing ? t("common.saveChanges") : t("common.saveAction"))}
          onPress={props.onSubmit}
        />
        {props.footer}
        {isEditing && <DeleteLink label={t("vaccine.deleteRecord")} onPress={handleDeletePress} />}
      </Screen>
      <ConfirmDialog
        body={t("common.cannotUndo")}
        confirmLabel={t("common.delete")}
        isVisible={isDeleteDialogOpen}
        title={t("dialog.deleteRecordTitle")}
        tone="danger"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
};

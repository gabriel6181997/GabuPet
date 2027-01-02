import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { useDeleteDialog } from "@/hooks/use-delete-dialog";
import { deleteAccount } from "@/session/delete-account-api";
import { useSignOut } from "@/session/use-sign-out";

/** 「退会する」と、その確認。消し終わるまで閉じず、終わったらログイン画面へ戻る */
export const DeleteAccount = () => {
  const { t } = useTranslation();
  const signOut = useSignOut();

  const deleteDialog = useDeleteDialog(async () => {
    const errorKey = await deleteAccount();

    // この端末に残した写しと、予約したお知らせも消す
    if (errorKey === null) {
      signOut();
    }

    return errorKey;
  });

  const handlePress = () => {
    deleteDialog.open();
  };

  return (
    <>
      <DeleteLink label={t("account.deleteAccount")} onPress={handlePress} />
      <ConfirmDialog
        {...deleteDialog.dialogProps}
        body={t("dialog.deleteAccountBody")}
        confirmLabel={t("dialog.deleteAccountConfirm")}
        title={t("dialog.deleteAccountTitle")}
        tone="danger"
      />
    </>
  );
};

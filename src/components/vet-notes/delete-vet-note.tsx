import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { useDeleteDialog } from "@/hooks/use-delete-dialog";
import { type DeleteErrorKey } from "@/supabase/request-error";

type DeleteVetNoteProps = { onDelete: () => Promise<DeleteErrorKey | null> };

/** 「このカルテを削除」と、その確認。体調の記録や通院メモも消えることを伝える */
export const DeleteVetNote = (props: DeleteVetNoteProps) => {
  const { t } = useTranslation();
  const deleteDialog = useDeleteDialog(props.onDelete);

  const handlePress = () => {
    deleteDialog.open();
  };

  return (
    <>
      <DeleteLink label={t("vetNote.delete")} onPress={handlePress} />
      <ConfirmDialog
        {...deleteDialog.dialogProps}
        body={t("dialog.deleteVetNoteBody")}
        confirmLabel={t("common.delete")}
        title={t("dialog.deleteVetNoteTitle")}
        tone="danger"
      />
    </>
  );
};

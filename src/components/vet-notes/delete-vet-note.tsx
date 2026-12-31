import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";

type DeleteVetNoteProps = { onDelete: () => void };

/** 「このカルテを削除」と、その確認。体調の記録や通院メモも消えることを伝える */
export const DeleteVetNote = (props: DeleteVetNoteProps) => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handlePress = () => {
    setIsDialogOpen(true);
  };

  const handleCancel = () => {
    setIsDialogOpen(false);
  };

  const handleConfirm = () => {
    setIsDialogOpen(false);
    props.onDelete();
  };

  return (
    <>
      <DeleteLink label={t("vetNote.delete")} onPress={handlePress} />
      <ConfirmDialog
        body={t("dialog.deleteVetNoteBody")}
        confirmLabel={t("common.delete")}
        isVisible={isDialogOpen}
        title={t("dialog.deleteVetNoteTitle")}
        tone="danger"
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />
    </>
  );
};

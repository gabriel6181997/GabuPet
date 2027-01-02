import { useState } from "react";
import { useTranslation } from "react-i18next";

import { type DeleteAccountErrorKey } from "@/session/delete-account-api";
import { type DeleteErrorKey } from "@/supabase/request-error";

type DialogErrorKey = DeleteErrorKey | DeleteAccountErrorKey;

/**
 * 削除や退会の確認のダイアログ。終わるまで閉じず、失敗したら開いたまま文を出す。
 * dialogProps は、そのまま ConfirmDialog に渡す
 */
export const useDeleteDialog = (onDelete: () => Promise<DialogErrorKey | null>) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<DialogErrorKey | null>(null);

  const open = () => {
    setErrorKey(null);
    setIsVisible(true);
  };

  const handleCancel = () => {
    setIsVisible(false);
  };

  const handleConfirm = async () => {
    setIsLoading(true);
    setErrorKey(null);

    const nextErrorKey = await onDelete();

    setIsLoading(false);
    setErrorKey(nextErrorKey);
    setIsVisible(nextErrorKey !== null);
  };

  return {
    open,
    dialogProps: {
      isVisible,
      isLoading,
      error: errorKey === null ? undefined : t(errorKey),
      onCancel: handleCancel,
      onConfirm: handleConfirm,
    },
  };
};

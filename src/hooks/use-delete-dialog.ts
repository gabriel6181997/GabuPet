import { useState } from "react";
import { useTranslation } from "react-i18next";

import { type DeleteErrorKey } from "@/supabase/request-error";

/**
 * 削除の確認のダイアログ。終わるまで閉じず、失敗したら開いたまま文を出す。
 * dialogProps は、そのまま ConfirmDialog に渡す
 */
export const useDeleteDialog = (onDelete: () => Promise<DeleteErrorKey | null>) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<DeleteErrorKey | null>(null);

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

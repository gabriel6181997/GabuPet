import { useTranslation } from "react-i18next";

import { Card } from "@/components/ui/card";
import { MessageState } from "@/components/ui/message-state";

type EmptyStateProps = {
  /** 渡さないときは「まだ記録がありません」 */
  message?: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

/** 一覧が0件のとき */
export const EmptyState = (props: EmptyStateProps) => {
  const { t } = useTranslation();

  return (
    <Card>
      <MessageState
        actionLabel={props.actionLabel}
        message={props.message ?? t("common.noRecords")}
        onActionPress={props.onActionPress}
      />
    </Card>
  );
};

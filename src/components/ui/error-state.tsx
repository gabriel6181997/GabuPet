import { useTranslation } from "react-i18next";

import { MessageState } from "@/components/ui/message-state";

type ErrorStateProps = {
  /** offline はインターネットにつながっていないとき */
  kind?: "load" | "offline";
  onRetry: () => void;
};

/** 画面の中身を読み込めなかったとき */
export const ErrorState = (props: ErrorStateProps) => {
  const { t } = useTranslation();

  return (
    <MessageState
      actionLabel={t("error.retry")}
      icon="alert"
      message={props.kind === "offline" ? t("error.offline") : t("error.load")}
      onActionPress={props.onRetry}
    />
  );
};

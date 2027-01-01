import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { socialProviders } from "@/session/auth-providers";
import { getProviderName } from "@/session/provider-names";
import { type Account, type SocialProvider } from "@/session/session-provider";
import { canUnlink, getEmailAfterUnlink } from "@/session/unlink-effect";
import { useUnlinkProvider } from "@/session/use-unlink-provider";

type UnlinkDialogProps = {
  account: Account;
  provider: SocialProvider;
  onClose: () => void;
};

/** 連携を解除する前の確認。解除するとログインできなくなるときは、できないことを伝える */
export const UnlinkDialog = (props: UnlinkDialogProps) => {
  const { t } = useTranslation();
  const { unlink, isUnlinking } = useUnlinkProvider();
  const [isBlocked, setIsBlocked] = useState(!canUnlink(props.account, props.provider));
  const [error, setError] = useState<string | null>(null);
  const provider = getProviderName(props.provider);

  if (isBlocked) {
    const [first = "", second = ""] = socialProviders
      .filter((item) => {
        return item !== props.provider;
      })
      .map(getProviderName);

    return (
      <ConfirmDialog
        body={t("dialog.unlinkBlockedBody", { first, second })}
        cancelLabel={t("common.close")}
        isVisible
        title={t("dialog.unlinkBlockedTitle", { provider })}
        onCancel={props.onClose}
      />
    );
  }

  const nextEmail = getEmailAfterUnlink(props.account, props.provider);

  const getBody = () => {
    if (nextEmail === props.account.email) {
      return t("dialog.unlinkBody", { provider });
    }

    return nextEmail === null
      ? t("dialog.unlinkBodyEmailRemoved", { provider, email: props.account.email })
      : t("dialog.unlinkBodyEmailChanged", { provider, email: nextEmail });
  };

  const confirm = async () => {
    setError(null);

    const result = await unlink(props.provider);

    if (result === "blocked") {
      setIsBlocked(true);
    } else if (result === null) {
      props.onClose();
    } else {
      setError(t(result));
    }
  };

  const handleConfirm = () => {
    void confirm();
  };

  return (
    <ConfirmDialog
      body={getBody()}
      confirmLabel={t("account.disconnect")}
      error={error ?? undefined}
      isLoading={isUnlinking}
      isVisible
      title={t("dialog.unlinkTitle", { provider })}
      onCancel={props.onClose}
      onConfirm={handleConfirm}
    />
  );
};

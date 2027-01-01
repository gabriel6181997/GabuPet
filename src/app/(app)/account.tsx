import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { AccountForm } from "@/components/account/account-form";
import { OwnerPhotoField } from "@/components/account/owner-photo-field";
import { SignInMethods } from "@/components/account/sign-in-methods";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { ErrorMessage } from "@/components/ui/error-message";
import { GroupTitle } from "@/components/ui/group-title";
import { Icon } from "@/components/ui/icon";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useFormatters } from "@/i18n/use-formatters";
import { sampleLastBackupTime } from "@/sample-data/account";
import { getProviderName } from "@/session/provider-names";
import { type SocialProvider, useSession } from "@/session/session-provider";
import { useLinkProvider } from "@/session/use-link-provider";
import { useOwner } from "@/session/use-owner";
import { useSignOut } from "@/session/use-sign-out";

const AccountScreen = () => {
  const { t } = useTranslation();
  const { formatTime } = useFormatters();
  const { account, owner } = useSession();
  const { link, pendingProvider, error } = useLinkProvider();
  const { changePhoto } = useOwner();
  const signOut = useSignOut();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // 退会してからログイン画面へ移り終わるまでの間
  if (!account || !owner) {
    return null;
  }

  const handlePhotoSave = (photo: ImageSourcePropType) => {
    return changePhoto(photo);
  };

  const handleLink = (provider: SocialProvider) => {
    void link(provider);
  };

  const handleDeletePress = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    setIsDeleteDialogOpen(false);
    signOut();
  };

  return (
    <>
      <Screen header={<ScreenHeader title={t("account.title")} />}>
        <OwnerPhotoField photo={owner.photo} onSave={handlePhotoSave} />
        <AccountForm account={account} owner={owner} />
        <GroupTitle title={t("account.signInMethods")} />
        <SignInMethods
          linkedProviders={account.linkedProviders}
          pendingProvider={pendingProvider}
          onLink={handleLink}
        />
        {error !== null && <ErrorMessage message={t(error.key, { provider: getProviderName(error.provider) })} />}
        <GroupTitle title={t("account.data")} />
        <MenuList>
          <MenuRow
            description={t("account.lastBackupToday", { time: formatTime(sampleLastBackupTime) })}
            icon="cloud"
            title={t("account.autoBackup")}
            tone="green"
            trailing={<Icon name="check" size={20} colorClassName="accent-vaccine" />}
          />
        </MenuList>
        <Paragraph text={t("account.backupNote")} variant="note" />
        <DeleteLink label={t("account.deleteAccount")} onPress={handleDeletePress} />
      </Screen>
      <ConfirmDialog
        body={t("dialog.deleteAccountBody")}
        confirmLabel={t("dialog.deleteAccountConfirm")}
        isVisible={isDeleteDialogOpen}
        title={t("dialog.deleteAccountTitle")}
        tone="danger"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
};

export default AccountScreen;

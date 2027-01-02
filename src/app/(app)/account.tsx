import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type ImageSourcePropType } from "react-native";

import { AccountForm } from "@/components/account/account-form";
import { BackupRow } from "@/components/account/backup-row";
import { DeleteAccount } from "@/components/account/delete-account";
import { OwnerPhotoField } from "@/components/account/owner-photo-field";
import { SignInMethods } from "@/components/account/sign-in-methods";
import { UnlinkDialog } from "@/components/account/unlink-dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { GroupTitle } from "@/components/ui/group-title";
import { MenuList } from "@/components/ui/menu-list";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { getProviderName } from "@/session/provider-names";
import { useSession } from "@/session/session-provider";
import { type SocialProvider } from "@/session/types";
import { useLinkProvider } from "@/session/use-link-provider";
import { useOwner } from "@/session/use-owner";
import { useSyncAccount } from "@/session/use-sync-account";

const AccountScreen = () => {
  const { t } = useTranslation();
  const { account, owner } = useSession();
  const { link, pendingProvider, error, clearError } = useLinkProvider();
  const { changePhoto } = useOwner();

  useSyncAccount();

  const [unlinkingProvider, setUnlinkingProvider] = useState<SocialProvider | null>(null);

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

  const handleUnlink = (provider: SocialProvider) => {
    clearError();
    setUnlinkingProvider(provider);
  };

  const handleUnlinkClose = () => {
    setUnlinkingProvider(null);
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
          onUnlink={handleUnlink}
        />
        {error !== null && <ErrorMessage message={t(error.key, { provider: getProviderName(error.provider) })} />}
        <GroupTitle title={t("account.data")} />
        <MenuList>
          <BackupRow />
        </MenuList>
        <Paragraph text={t("account.backupNote")} variant="note" />
        <DeleteAccount />
      </Screen>
      {unlinkingProvider !== null && (
        <UnlinkDialog account={account} provider={unlinkingProvider} onClose={handleUnlinkClose} />
      )}
    </>
  );
};

export default AccountScreen;

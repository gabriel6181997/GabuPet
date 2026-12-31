import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { AccountCard } from "@/components/account/account-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DeleteLink } from "@/components/ui/delete-link";
import { GroupTitle } from "@/components/ui/group-title";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { TabScreenHeader } from "@/components/ui/tab-screen-header";
import { useLanguage } from "@/i18n/language-provider";
import { usePets, useSelectedPet } from "@/pets/pet-provider";
import { useSession } from "@/session/session-provider";
import { useSignOut } from "@/session/use-sign-out";

const handleAccountPress = () => {
  router.push("/account");
};

const handleNotificationsPress = () => {
  router.push("/notifications");
};

const handleLanguagePress = () => {
  router.push("/language");
};

const handleTermsPress = () => {
  router.push("/terms");
};

const handlePrivacyPress = () => {
  router.push("/privacy");
};

const handleContactPress = () => {
  router.push("/contact");
};

const SettingsScreen = () => {
  const { t } = useTranslation();
  const { account, owner, setStage } = useSession();
  const { pets } = usePets();
  const selectedPet = useSelectedPet();
  const { preference, language } = useLanguage();
  const signOut = useSignOut();
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const petNames = pets
    .map((pet) => {
      return pet.name;
    })
    .join(t("common.separator"));

  const handlePetsPress = () => {
    router.push({ pathname: "/pets/[petId]", params: { petId: selectedPet.id } });
  };

  const handleSignOutPress = () => {
    setIsSignOutDialogOpen(true);
  };

  const handleSignOutCancel = () => {
    setIsSignOutDialogOpen(false);
  };

  const handleSignOutConfirm = () => {
    setIsSignOutDialogOpen(false);
    signOut();
  };

  const handleConsentPreviewPress = () => {
    setStage("consent");
  };

  return (
    <>
      <Screen header={<TabScreenHeader title={t("settings.title")} />} isTab>
        <AccountCard account={account} owner={owner} onPress={handleAccountPress} />
        <GroupTitle title={t("settings.pets")} />
        <MenuList>
          <MenuRow
            description={petNames}
            icon="paw"
            title={t("settings.managePets")}
            tone="primary"
            onPress={handlePetsPress}
          />
        </MenuList>
        <GroupTitle title={t("settings.appSettings")} />
        <MenuList>
          <MenuRow
            description={t("settings.notificationsSub")}
            icon="bell"
            title={t("settings.notifications")}
            tone="bell"
            onPress={handleNotificationsPress}
          />
          <MenuRow
            description={
              preference === "device"
                ? t("settings.languageSubDevice", { language: t(`language.${language}`) })
                : t(`language.${preference}`)
            }
            icon="globe"
            title={t("settings.language")}
            tone="green"
            onPress={handleLanguagePress}
          />
        </MenuList>
        <GroupTitle title={t("settings.other")} />
        <MenuList>
          <MenuRow icon="document" title={t("settings.terms")} onPress={handleTermsPress} />
          <MenuRow icon="lock" title={t("settings.privacy")} onPress={handlePrivacyPress} />
          <MenuRow icon="mail" title={t("settings.contact")} onPress={handleContactPress} />
          <MenuRow
            title={t("settings.version")}
            trailing={
              <Text className="font-rounded-bold text-sm text-foreground-muted">{Constants.expoConfig?.version}</Text>
            }
          />
        </MenuList>
        {/* 規約の版を比べる仕組みができるまで、36 の画面を開くために置く。開発中だけ出る */}
        {__DEV__ && (
          <MenuList>
            <MenuRow title="（確認用）規約の再同意を出す" onPress={handleConsentPreviewPress} />
          </MenuList>
        )}
        <DeleteLink icon="signOut" label={t("settings.signOut")} onPress={handleSignOutPress} />
        <Paragraph text={t("common.disclaimer")} variant="note" />
      </Screen>
      <ConfirmDialog
        body={t("dialog.signOutBody")}
        confirmLabel={t("settings.signOut")}
        icon="signOut"
        isVisible={isSignOutDialogOpen}
        title={t("dialog.signOutTitle")}
        tone="danger"
        onCancel={handleSignOutCancel}
        onConfirm={handleSignOutConfirm}
      />
    </>
  );
};

export default SettingsScreen;

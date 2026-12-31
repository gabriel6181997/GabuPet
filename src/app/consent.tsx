import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import { ConsentCheck } from "@/components/auth/consent-check";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { Paragraph } from "@/components/ui/paragraph";
import { recordConsent } from "@/legal/consent-api";
import { useSession } from "@/session/session-provider";
import { useSignOut } from "@/session/use-sign-out";
import { getSaveErrorKey, type SaveErrorKey } from "@/supabase/request-error";

const handleTermsPress = () => {
  router.push("/terms");
};

const handlePrivacyPress = () => {
  router.push("/privacy");
};

const handleContactPress = () => {
  router.push("/contact");
};

/** 規約の再同意（36）。同意しない人は、ログアウトとお問い合わせだけができる */
const ConsentScreen = () => {
  const { t } = useTranslation();
  const { account, finishConsent } = useSession();
  const signOut = useSignOut();
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorKey, setErrorKey] = useState<SaveErrorKey | null>(null);

  const handleAgreeChange = (isChecked: boolean) => {
    setHasAgreed(isChecked);
  };

  const handleContinuePress = async () => {
    setIsSaving(true);
    setErrorKey(null);

    try {
      if (account?.userId) {
        await recordConsent(account.userId);
      }

      finishConsent();
    } catch (error) {
      console.warn("規約に同意したことを保存できませんでした", error);
      setErrorKey(getSaveErrorKey(error));
      setIsSaving(false);
    }
  };

  const handleSignOutPress = () => {
    signOut();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="grow gap-4.5 px-6 pt-safe-offset-12 pb-safe-offset-4"
    >
      <View className="size-22 items-center justify-center self-center rounded-full bg-primary-soft">
        <Icon name="document" size={40} colorClassName="accent-primary" />
      </View>
      <View className="gap-2">
        <Text accessibilityRole="header" className="text-center font-rounded-black text-[22px] text-foreground">
          {t("legal.updatedTitle")}
        </Text>
        <Paragraph className="text-center" text={t("legal.updatedLead")} />
      </View>
      <MenuList>
        <MenuRow icon="document" title={t("settings.terms")} onPress={handleTermsPress} />
        <MenuRow icon="lock" title={t("settings.privacy")} onPress={handlePrivacyPress} />
      </MenuList>
      <View className="mt-auto gap-3">
        <ConsentCheck isChecked={hasAgreed} onChange={handleAgreeChange} />
        {errorKey && <ErrorMessage message={t(errorKey)} />}
        <Button
          isDisabled={!hasAgreed}
          isLoading={isSaving}
          label={t("legal.agreeAndContinue")}
          onPress={handleContinuePress}
        />
        <View className="flex-row flex-wrap justify-center gap-3">
          <Button label={t("settings.signOut")} variant="text" onPress={handleSignOutPress} />
          <Button label={t("settings.contact")} variant="text" onPress={handleContactPress} />
        </View>
      </View>
    </ScrollView>
  );
};

export default ConsentScreen;

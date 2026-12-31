import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import { ConsentCheck } from "@/components/auth/consent-check";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { Paragraph } from "@/components/ui/paragraph";
import { useSession } from "@/session/session-provider";
import { useSignOut } from "@/session/use-sign-out";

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
  const { setStage } = useSession();
  const signOut = useSignOut();
  const [hasAgreed, setHasAgreed] = useState(false);

  const handleAgreeChange = (isChecked: boolean) => {
    setHasAgreed(isChecked);
  };

  const handleContinuePress = () => {
    setStage("ready");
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
        <Button isDisabled={!hasAgreed} label={t("legal.agreeAndContinue")} onPress={handleContinuePress} />
        <View className="flex-row flex-wrap justify-center gap-3">
          <Button label={t("settings.signOut")} variant="text" onPress={handleSignOutPress} />
          <Button label={t("settings.contact")} variant="text" onPress={handleContactPress} />
        </View>
      </View>
    </ScrollView>
  );
};

export default ConsentScreen;

import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useSession } from "@/session/session-provider";

const ContactDoneScreen = () => {
  const { t } = useTranslation();
  const { stage } = useSession();
  // 規約の再同意から来たときは、まだ設定を開けないので、再同意の画面へ戻る
  const isConsenting = stage === "consent";

  const handleBackPress = () => {
    router.dismissTo(isConsenting ? "/consent" : "/settings");
  };

  return (
    <Screen header={<ScreenHeader onBackPress={handleBackPress} />}>
      <View className="items-center gap-4 pt-15 pb-2">
        <View className="size-22 items-center justify-center rounded-full bg-vaccine-soft">
          <Icon name="check" size={44} colorClassName="accent-vaccine" />
        </View>
        <Text accessibilityRole="header" className="text-center font-rounded-black text-[22px] text-foreground">
          {t("contact.sentTitle")}
        </Text>
        <Paragraph className="text-center" text={t("contact.sentLead")} />
      </View>
      <Button label={isConsenting ? t("common.back") : t("contact.backToSettings")} onPress={handleBackPress} />
    </Screen>
  );
};

export default ContactDoneScreen;

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, ScrollView, Text, View } from "react-native";

import catImage from "@/assets/images/illustrations/cat.png";
import dogImage from "@/assets/images/illustrations/dog.png";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Paragraph } from "@/components/ui/paragraph";
import { requestNotificationPermission } from "@/notifications/request-permission";
import { useSession } from "@/session/session-provider";

const NotifyScreen = () => {
  const { t } = useTranslation();
  const { finishOnboarding } = useSession();
  const [isRequesting, setIsRequesting] = useState(false);

  // 端末の画面で許可しなくても、先へ進む。あとから設定で変えられる
  const handleAllowPress = async () => {
    setIsRequesting(true);
    await requestNotificationPermission();
    finishOnboarding();
  };

  const handleLaterPress = () => {
    finishOnboarding();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="grow justify-center gap-4 px-7 pt-safe-offset-6 pb-safe-offset-10"
    >
      <View className="size-20 items-center justify-center self-center rounded-full bg-weight-soft">
        <Icon name="bell" size={38} colorClassName="accent-weight" />
      </View>
      <View className="flex-row self-center">
        <Image
          accessibilityLabel={t("auth.illustrationDog")}
          className="h-40.5 w-38"
          resizeMode="contain"
          source={dogImage}
        />
        <Image
          accessibilityLabel={t("auth.illustrationCat")}
          className="-ml-8 h-40.5 w-38"
          resizeMode="contain"
          source={catImage}
        />
      </View>
      <Text accessibilityRole="header" className="text-center font-rounded-black text-[22px] text-foreground">
        {t("onboarding.notify.title")}
      </Text>
      <Paragraph className="text-center" text={t("onboarding.notify.lead")} />
      <Button isLoading={isRequesting} label={t("onboarding.notify.allow")} onPress={handleAllowPress} />
      <Button
        isDisabled={isRequesting}
        label={t("onboarding.notify.later")}
        variant="secondary"
        onPress={handleLaterPress}
      />
    </ScrollView>
  );
};

export default NotifyScreen;

import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";

import { ConsentCheck } from "@/components/auth/consent-check";
import { SignInHero } from "@/components/auth/sign-in-hero";
import { SocialButton } from "@/components/auth/social-button";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { useSession } from "@/session/session-provider";
import { type SocialProvider } from "@/session/types";
import { useSocialSignIn } from "@/session/use-social-sign-in";

const socialProviders = [
  { provider: "line", labelKey: "auth.continueWithLine" },
  { provider: "apple", labelKey: "auth.continueWithApple" },
  { provider: "google", labelKey: "auth.continueWithGoogle" },
] as const;

const handleEmailPress = () => {
  router.push("/email");
};

const SignInScreen = () => {
  const { t } = useTranslation();
  const { signIn, pendingProvider, errorKey } = useSocialSignIn();
  const { hasAgreed, setHasAgreed } = useSession();

  const handleAgreeChange = (isChecked: boolean) => {
    setHasAgreed(isChecked);
  };

  const handleSocialPress = (provider: SocialProvider) => {
    void signIn(provider);
  };

  return (
    <View className="flex-1 overflow-hidden bg-background">
      <View className="absolute -top-15 -left-17.5 size-50 rounded-full bg-vaccine-soft" />
      <View className="absolute -right-12.5 -bottom-17.5 size-48 rounded-full bg-medicine-soft" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow justify-between gap-4 px-7 pt-safe-offset-4 pb-safe-offset-4"
      >
        <SignInHero />
        <View className="gap-2.5">
          <ConsentCheck isChecked={hasAgreed} onChange={handleAgreeChange} />
          {errorKey !== null && <ErrorMessage message={t(errorKey)} />}
          {socialProviders.map((item) => {
            return (
              <SocialButton
                key={item.provider}
                isDisabled={!hasAgreed || pendingProvider !== null}
                isLoading={pendingProvider === item.provider}
                label={t(item.labelKey)}
                provider={item.provider}
                onPress={handleSocialPress}
              />
            );
          })}
          <Button
            isDisabled={!hasAgreed || pendingProvider !== null}
            label={t("auth.continueWithEmail")}
            variant="text"
            onPress={handleEmailPress}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default SignInScreen;

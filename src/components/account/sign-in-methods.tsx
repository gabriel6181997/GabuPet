import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, type ImageSourcePropType, Pressable, Text, View } from "react-native";

import appleLogo from "@/assets/images/brands/apple.png";
import googleLogo from "@/assets/images/brands/google.png";
import lineLogo from "@/assets/images/brands/line.png";
import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { getProviderName } from "@/session/provider-names";
import { type SocialProvider } from "@/session/session-provider";

const providers = [
  { provider: "line", logo: lineLogo, frame: "size-9", image: "size-9" },
  { provider: "apple", logo: appleLogo, frame: "size-6", image: "h-5 w-4" },
  // 画像のまわりに余白と枠があるので、大きめに出して、まん中だけを見せる
  { provider: "google", logo: googleLogo, frame: "size-6", image: "size-8" },
] as const satisfies { provider: SocialProvider; logo: ImageSourcePropType; frame: string; image: string }[];

type SignInMethodsProps = {
  linkedProviders: readonly SocialProvider[];
  /** 連携している間のサービス。その間は、どのボタンも押せない */
  pendingProvider: SocialProvider | null;
  onLink: (provider: SocialProvider) => void;
  onUnlink: (provider: SocialProvider) => void;
};

/** ログインに使える LINE・Apple・Google と、連携しているかどうか */
export const SignInMethods = (props: SignInMethodsProps) => {
  const { t } = useTranslation();

  return (
    <MenuList>
      {providers.map((item) => {
        const name = getProviderName(item.provider);
        const isPending = props.pendingProvider === item.provider;
        const isDisabled = props.pendingProvider !== null;
        const isLinked = props.linkedProviders.includes(item.provider);

        const label = t(isLinked ? "account.disconnect" : "account.connect");

        const handlePress = () => {
          if (isLinked) {
            props.onUnlink(item.provider);
          } else {
            props.onLink(item.provider);
          }
        };

        return (
          <MenuRow
            key={item.provider}
            description={isLinked ? t("account.connected") : undefined}
            descriptionTone="success"
            leading={
              <View
                className={`size-9 items-center justify-center overflow-hidden rounded-[10px] ${item.provider === "line" ? "" : "border border-border bg-surface"}`}
              >
                <View className={`items-center justify-center overflow-hidden ${item.frame}`}>
                  <Image accessible={false} className={item.image} resizeMode="contain" source={item.logo} />
                </View>
              </View>
            }
            title={name}
            trailing={
              <Pressable
                accessibilityLabel={`${name} ${label}`}
                accessibilityRole="button"
                accessibilityState={{ disabled: isDisabled, busy: isPending }}
                className={`min-h-8 min-w-21 items-center justify-center rounded-full border border-border bg-surface px-3 active:bg-surface-muted ${isDisabled && !isPending ? "opacity-40" : ""}`}
                disabled={isDisabled}
                hitSlop={8}
                onPress={handlePress}
              >
                {isPending ? (
                  <ActivityIndicator colorClassName="accent-primary" size="small" />
                ) : (
                  <Text className={`font-rounded-bold text-xs ${isLinked ? "text-foreground-sub" : "text-primary"}`}>
                    {label}
                  </Text>
                )}
              </Pressable>
            }
          />
        );
      })}
    </MenuList>
  );
};

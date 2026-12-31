import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { OwnerAvatar } from "@/components/account/owner-avatar";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { getProviderName } from "@/session/provider-names";
import { type Account, type Owner } from "@/session/session-provider";

type AccountCardProps = {
  account: Account | null;
  owner: Owner | null;
  onPress: () => void;
};

/** 設定の一番上の、飼い主のカード */
export const AccountCard = (props: AccountCardProps) => {
  const { t } = useTranslation();
  const provider = props.account?.provider ?? "email";

  return (
    <Card className="flex-row items-center" onPress={props.onPress}>
      <OwnerAvatar photo={props.owner?.photo ?? null} size="medium" />
      <View className="flex-1 gap-0.5">
        <Text className="font-rounded-black text-[15px] text-foreground">
          {t("settings.ownerName", { name: props.owner?.name ?? "" })}
        </Text>
        <Text className="font-rounded-bold text-xs text-foreground-muted">
          {provider === "email"
            ? t("settings.signedInWithEmail")
            : t("settings.signedInWith", { provider: getProviderName(provider) })}
        </Text>
      </View>
      <Icon name="chevronRight" size={20} colorClassName="accent-foreground-muted" />
    </Card>
  );
};

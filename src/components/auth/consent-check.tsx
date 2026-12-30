import { router } from "expo-router";
import { Trans, useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Checkbox } from "@/components/ui/checkbox";

type ConsentCheckProps = {
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
};

const handleTermsPress = () => {
  router.push("/terms");
};

const handlePrivacyPress = () => {
  router.push("/privacy");
};

/** 利用規約とプライバシーポリシーへの同意。チェックするまで、ログインのボタンは押せない */
export const ConsentCheck = (props: ConsentCheckProps) => {
  const { t } = useTranslation();
  // 読み上げには、リンクの印（<terms> など）を除いた文を使う
  const label = t("auth.agree").replace(/<[^>]+>/g, "");

  return (
    <View className="flex-row items-start gap-2.5 self-center px-0.5 pb-1">
      <Checkbox accessibilityLabel={label} isChecked={props.isChecked} onChange={props.onChange} />
      <View className="shrink">
        <Text className="font-rounded-bold text-xs leading-5 text-foreground">
          <Trans
            components={{
              terms: <Text accessibilityRole="link" className="underline" onPress={handleTermsPress} />,
              privacy: <Text accessibilityRole="link" className="underline" onPress={handlePrivacyPress} />,
            }}
            i18nKey="auth.agree"
            t={t}
          />
        </Text>
        <Text className="font-rounded-medium text-[11px] text-foreground-muted">{t("auth.agreeNote")}</Text>
      </View>
    </View>
  );
};

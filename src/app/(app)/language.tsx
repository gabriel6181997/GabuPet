import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { RadioList } from "@/components/ui/radio-list";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type LanguagePreference, useLanguage } from "@/i18n/language-provider";

const LanguageScreen = () => {
  const { t } = useTranslation();
  const { preference, setPreference, language } = useLanguage();
  const currentLanguage = language === "ja" ? t("language.nameJa") : t("language.nameEn");

  const handleLanguageChange = (nextPreference: LanguagePreference) => {
    setPreference(nextPreference);
  };

  return (
    <Screen header={<ScreenHeader title={t("language.title")} />}>
      <Text accessibilityRole="header" className="font-rounded-black text-[13px] text-foreground-sub">
        {t("language.display")}
      </Text>
      <RadioList
        accessibilityLabel={t("language.display")}
        options={[
          {
            value: "device",
            label: t("language.device"),
            description:
              preference === "device" ? t("language.currentlyShown", { language: currentLanguage }) : undefined,
          },
          { value: "ja", label: t("language.ja") },
          { value: "en", label: t("language.en") },
        ]}
        value={preference}
        onChange={handleLanguageChange}
      />
      <Text className="font-rounded-medium text-xs leading-5 text-foreground-muted">{t("language.note")}</Text>
    </Screen>
  );
};

export default LanguageScreen;

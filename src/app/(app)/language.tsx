import { useTranslation } from "react-i18next";

import { GroupTitle } from "@/components/ui/group-title";
import { Paragraph } from "@/components/ui/paragraph";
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
      <GroupTitle title={t("language.display")} />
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
      <Paragraph text={t("language.note")} variant="note" />
    </Screen>
  );
};

export default LanguageScreen;

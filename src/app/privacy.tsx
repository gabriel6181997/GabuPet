import { useTranslation } from "react-i18next";

import { LegalScreen } from "@/components/legal/legal-screen";

const PrivacyScreen = () => {
  const { t } = useTranslation();

  return <LegalScreen kind="privacy" title={t("settings.privacy")} />;
};

export default PrivacyScreen;

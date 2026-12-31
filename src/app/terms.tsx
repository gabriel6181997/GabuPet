import { useTranslation } from "react-i18next";

import { LegalScreen } from "@/components/legal/legal-screen";

const TermsScreen = () => {
  const { t } = useTranslation();

  return <LegalScreen kind="terms" title={t("settings.terms")} />;
};

export default TermsScreen;

import { useTranslation } from "react-i18next";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";
import { useSession } from "@/session/session-provider";

const SettingsScreen = () => {
  const { t } = useTranslation();
  const { setStage } = useSession();

  return (
    <PlaceholderScreen
      number="24"
      title={t("settings.title")}
      isTab
      actions={[
        { label: "アカウント", href: "/account" },
        { label: "ペットの管理", href: "/pets/1" },
        { label: "通知の設定", href: "/notifications" },
        { label: t("settings.language"), href: "/language" },
        { label: "利用規約", href: "/terms" },
        { label: "プライバシーポリシー", href: "/privacy" },
        { label: "お問い合わせ", href: "/contact" },
        {
          label: "ログアウト",
          onPress: () => {
            setStage("signedOut");
          },
        },
        {
          label: "（確認用）規約の再同意を出す",
          onPress: () => {
            setStage("consent");
          },
        },
      ]}
    />
  );
};

export default SettingsScreen;

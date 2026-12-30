import { PlaceholderScreen } from "@/components/placeholder-screen";

const ResetPasswordScreen = () => {
  return (
    <PlaceholderScreen
      number="02e"
      title="パスワードの再設定"
      actions={[{ label: "コードを送る", href: "/new-password" }]}
    />
  );
};

export default ResetPasswordScreen;

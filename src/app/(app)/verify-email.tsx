import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { sampleEmail } from "@/sample-data/account";
import { useSession } from "@/session/session-provider";
import { goBack } from "@/utils/go-back";

const VerifyEmailScreen = () => {
  const { pendingEmail } = useSession();

  const handleVerified = () => {
    goBack();
  };

  // アカウントの画面（26）を作るまでは、見本のメールアドレスを出す
  return <VerifyEmailForm email={pendingEmail ?? sampleEmail} onVerified={handleVerified} />;
};

export default VerifyEmailScreen;

import { createContext, type PropsWithChildren, use, useState } from "react";

/**
 * アプリのどの部分を開けるか。
 * - signedOut：ログインしていない
 * - consent：ログイン済みで、同意した規約の版が古い
 * - onboarding：ログイン済みで、名前・ペットの登録・通知の許可のどれかが終わっていない
 * - ready：すべて終わっている
 */
export type SessionStage = "signedOut" | "consent" | "onboarding" | "ready";

type SessionContextValue = {
  stage: SessionStage;
  setStage: (stage: SessionStage) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

// Supabase につなぐまでの仮の状態。アプリを開き直すとログイン前に戻る
export const SessionProvider = (props: PropsWithChildren) => {
  const [stage, setStage] = useState<SessionStage>("signedOut");

  return <SessionContext value={{ stage, setStage }}>{props.children}</SessionContext>;
};

export const useSession = () => {
  const session = use(SessionContext);

  if (!session) {
    throw new Error("useSession は SessionProvider の中で使ってください");
  }

  return session;
};

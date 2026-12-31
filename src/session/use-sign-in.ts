import { usePets } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { sampleAccounts, sampleOwner } from "@/sample-data/account";
import { samplePets } from "@/sample-data/pets";
import { emptyRecords, sampleRecords } from "@/sample-data/records";

import { type Account, type SocialProvider, useSession } from "./session-provider";

// Supabase につなぐまでの仮のログイン。
// LINE・Apple・Google と新規登録は「はじめての人」、メールアドレスのログインは「登録が終わっている人」として動かす
export const useSignIn = () => {
  const { startOnboarding, resumeSession } = useSession();
  const { setPets } = usePets();
  const { setRecords } = useRecords();

  /** はじめての人として始める */
  const start = (account: Account) => {
    setPets([]);
    setRecords(emptyRecords);
    startOnboarding(account);
  };

  const signUp = (provider: SocialProvider) => {
    start(sampleAccounts[provider]);
  };

  const signUpWithEmail = (email: string) => {
    start({ ...sampleAccounts.email, email });
  };

  const signIn = (email: string) => {
    setPets(samplePets);
    setRecords(sampleRecords);
    resumeSession({ ...sampleAccounts.email, email }, sampleOwner);
  };

  return { signUp, signUpWithEmail, signIn };
};

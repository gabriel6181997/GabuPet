import { usePets } from "@/pets/pet-provider";
import { sampleAccounts, sampleOwner } from "@/sample-data/account";
import { samplePets } from "@/sample-data/pets";

import { type Account, useSession } from "./session-provider";

// Supabase につなぐまでの仮のログイン。
// LINE・Apple・Google と新規登録は「はじめての人」、メールアドレスのログインは「登録が終わっている人」として動かす
export const useSignIn = () => {
  const { startOnboarding, resumeSession } = useSession();
  const { setPets } = usePets();

  const signUp = (provider: Account["provider"]) => {
    setPets([]);
    startOnboarding(sampleAccounts[provider]);
  };

  const signIn = () => {
    setPets(samplePets);
    resumeSession(sampleOwner);
  };

  return { signUp, signIn };
};

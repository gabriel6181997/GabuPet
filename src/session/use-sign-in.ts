import { type User } from "@supabase/supabase-js";

import { usePets } from "@/pets/pet-provider";
import { useRecords } from "@/records/records-provider";
import { sampleAccounts, sampleOwner } from "@/sample-data/account";
import { samplePets } from "@/sample-data/pets";
import { emptyRecords, sampleRecords } from "@/sample-data/records";

import { type Account, type SocialProvider, useSession } from "./session-provider";

const toEmailAccount = (user: User): Account => {
  return { provider: "email", email: user.email ?? null, linkedProviders: [], name: "", photo: null };
};

// 飼い主・ペット・記録を Supabase につなぐまでの仮の動き。
// 新規登録した人は「はじめての人」、ログインした人は「登録が終わっている人」として、見本のデータで動かす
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

  // LINE・Apple・Google は、まだつないでいない。ログインしたことにして進む
  const signUp = (provider: SocialProvider) => {
    start(sampleAccounts[provider]);
  };

  const startAsNewUser = (user: User) => {
    start(toEmailAccount(user));
  };

  const resumeAsRegisteredUser = (user: User) => {
    setPets(samplePets);
    setRecords(sampleRecords);
    resumeSession(toEmailAccount(user), sampleOwner);
  };

  return { signUp, startAsNewUser, resumeAsRegisteredUser };
};

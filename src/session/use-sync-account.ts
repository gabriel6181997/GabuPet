import { useIsFocused } from "expo-router";
import { useEffect, useEffectEvent } from "react";

import { fetchChangedAccount } from "./fetch-changed-account";
import { useSession } from "./session-provider";

/** この画面を開くたびに、ほかの端末で変えた連携とメールアドレスを反映する */
export const useSyncAccount = () => {
  const { account, replaceAccount } = useSession();
  const isFocused = useIsFocused();

  const sync = useEffectEvent(async () => {
    if (!account) {
      return;
    }

    const changed = await fetchChangedAccount(account);

    if (changed) {
      replaceAccount(account, changed);
    }
  });

  useEffect(() => {
    if (isFocused) {
      void sync();
    }
  }, [isFocused]);
};

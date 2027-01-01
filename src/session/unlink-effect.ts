import { authProviders } from "./auth-providers";
import { type Account, type SocialProvider } from "./session-provider";

/**
 * 連携を解除したあとのメールアドレス。なくなるときは null。
 * 今のアドレスと同じログイン方法が残っていれば変わらない（アドレスがない人は、アドレスのない方法が残っていれば、ないまま）。
 * 残っていなければ、Supabase が、残った中で最初に見つかったアドレスに変える
 */
export const getEmailAfterUnlink = (account: Account, provider: SocialProvider) => {
  const remaining = account.identities.filter((item) => {
    return item.provider !== authProviders[provider];
  });

  const hasCurrentEmail = remaining.some((item) => {
    return item.email === account.email;
  });

  if (hasCurrentEmail) {
    return account.email;
  }

  return (
    remaining.find((item) => {
      return item.email !== null;
    })?.email ?? null
  );
};

/**
 * 連携を解除しても、ログインする方法が残るか。
 * LINE などで登録した人は、あとからメールアドレスを足してもパスワードがないので、パスワードを決めた人だけメールアドレスを数える
 */
export const canUnlink = (account: Account, provider: SocialProvider) => {
  const hasOtherProvider = account.linkedProviders.some((item) => {
    return item !== provider;
  });

  return hasOtherProvider || (account.hasPassword && getEmailAfterUnlink(account, provider) !== null);
};

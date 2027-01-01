import { type Provider } from "@supabase/supabase-js";

import { type SocialProvider } from "./session-provider";

/** Supabase での、サービスの名前。LINE は Supabase に用意がなく、自分で足したものなので custom: が付く */
export const authProviders = {
  line: "custom:line",
  apple: "apple",
  google: "google",
} as const satisfies Record<SocialProvider, Provider>;

export const socialProviders = ["line", "apple", "google"] as const satisfies readonly SocialProvider[];

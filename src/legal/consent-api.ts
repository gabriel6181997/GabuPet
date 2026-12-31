import { supabase } from "@/supabase/client";
import { createRequestError } from "@/supabase/request-error";

import { getMissingConsents } from "./legal-versions";

/** 今の版に同意していない規約を、サーバーの記録から調べる */
export const fetchMissingConsents = async (userId: string) => {
  const { data, error, status } = await supabase.from("consents").select("document, version").eq("user_id", userId);

  if (error) {
    throw createRequestError(status === 0, error);
  }

  return getMissingConsents(data as { document: string; version: string }[]);
};

/** 今の版に同意したことを記録する。同意した日時は、サーバーが入れる */
export const recordConsent = async (userId: string) => {
  const missing = await fetchMissingConsents(userId);

  if (missing.length === 0) {
    return;
  }

  const { error, status } = await supabase.from("consents").insert(
    missing.map((consent) => {
      return { ...consent, user_id: userId };
    }),
  );

  if (error) {
    throw createRequestError(status === 0, error);
  }
};

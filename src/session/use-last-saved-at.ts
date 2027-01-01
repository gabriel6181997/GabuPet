import { skipToken, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { usePets } from "@/pets/pet-provider";
import { getLatestDate, parseTimestamp } from "@/utils/time";

import { fetchLastSavedAt } from "./last-saved-api";
import { getLastSavedKey } from "./last-saved-query";
import { useSession } from "./session-provider";

/** 端末に残した写しからわかる日時。日時のわからないものが1つでもあれば、古い日時を出さないように null にする */
const getKnownDate = (timestamps: readonly (string | null)[]) => {
  const known = timestamps.filter((timestamp) => {
    return timestamp !== null;
  });

  return known.length === timestamps.length ? getLatestDate(known.map(parseTimestamp)) : null;
};

/** サーバーに最後に保存した日時。わからないときは null。電波がないときは、端末に残した写しの日時を使う */
export const useLastSavedAt = () => {
  const { account, owner } = useSession();
  const { pets } = usePets();
  const userId = account?.userId ?? null;
  const petIds = pets.map((pet) => {
    return pet.id;
  });
  const { data, isSuccess, isFetchedAfterMount, refetch } = useQuery({
    queryKey: getLastSavedKey(userId),
    queryFn:
      userId === null
        ? skipToken
        : () => {
            return fetchLastSavedAt(userId, petIds);
          },
  });

  // 名前や画像を保存すると owner が変わるので、そのたびに読み直す
  useEffect(() => {
    if (userId !== null) {
      void refetch({ cancelRefetch: false });
    }
  }, [userId, owner, pets, refetch]);

  if (isSuccess && isFetchedAfterMount) {
    return data === null ? null : parseTimestamp(data);
  }

  return (
    owner &&
    getKnownDate([
      data ?? null,
      owner.updatedAt,
      ...pets.map((pet) => {
        return pet.updatedAt;
      }),
    ])
  );
};

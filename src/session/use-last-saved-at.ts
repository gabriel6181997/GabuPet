import { useEffect, useState } from "react";

import { usePets } from "@/pets/pet-provider";
import { getLatestDate, parseTimestamp } from "@/utils/time";

import { fetchLastSavedAt } from "./last-saved-api";
import { useSession } from "./session-provider";

/** 端末に残した写しからわかる日時。保存したあとで日時をまだ読み直していないものがあれば、古い日時を出さないように null にする */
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
  const [lastSavedAt, setLastSavedAt] = useState(() => {
    return (
      owner &&
      getKnownDate([
        owner.updatedAt,
        ...pets.map((pet) => {
          return pet.updatedAt;
        }),
      ])
    );
  });

  // 名前や画像を保存すると owner が変わるので、そのたびに読み直す
  useEffect(() => {
    let isActive = true;

    const load = async (id: string) => {
      try {
        const date = await fetchLastSavedAt(id);

        if (isActive) {
          setLastSavedAt(date);
        }
      } catch (error) {
        console.warn("最後に保存した日時を読み込めませんでした", error);
      }
    };

    if (userId !== null) {
      void load(userId);
    }

    return () => {
      isActive = false;
    };
  }, [userId, owner, pets]);

  return lastSavedAt;
};

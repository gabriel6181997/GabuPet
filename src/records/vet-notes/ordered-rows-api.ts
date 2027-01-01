import { randomUUID } from "expo-crypto";

import { supabase } from "@/supabase/client";
import { fetchAllRows, sendRequest } from "@/supabase/table-rows-api";

/** 聞きたいことや検査の結果のように、順番を持ち、カルテや通院メモの中にある表 */
type OrderedTable<T> = {
  table: string;
  /** 元のカルテや通院メモの ID が入る項目 */
  parentColumn: string;
  columns: readonly (keyof T & string)[];
};

type Parent = { id: string; petId: string };

type OrderedRow<T> = T & { id: string; position: number };

/** 同じ中身のものを1つだけ取り出す。なければ undefined */
const take = <T>(items: T[], isSame: (item: T) => boolean) => {
  const index = items.findIndex(isSame);

  return index === -1 ? undefined : items.splice(index, 1)[0];
};

/** 1匹分をすべて、並んでいる順に読む */
export const fetchOrderedRows = <T extends object, P extends object>(source: OrderedTable<T>, petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(source.table)
      .select([source.parentColumn, ...source.columns].join(", "))
      .eq("pet_id", petId)
      .order("position")
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<(T & P)[], { merge: false }>();
  });
};

/**
 * 今の入力に合わせて、足す・消す・並べ直す。previous は、直す前に画面に出していたもの。
 * 今サーバーにあるものと見比べて、自分が変えた所だけを保存する。ほかの端末で足したものは残し、消したものは戻さない。
 * 新しく作るときは previous を null にする。前に押したときのものが残っていても、今の入力と同じにする
 */
export const saveOrderedRows = async <T extends object>(
  source: OrderedTable<T>,
  parent: Parent,
  next: readonly T[],
  previous: readonly T[] | null,
) => {
  const toKey = (item: T) => {
    return JSON.stringify(
      source.columns.map((column) => {
        return item[column];
      }),
    );
  };

  if (previous !== null && next.map(toKey).join() === previous.map(toKey).join()) {
    return;
  }

  const savedRows = await fetchAllRows((from, to) => {
    return supabase
      .from(source.table)
      .select(["id", "position", ...source.columns].join(", "))
      .eq(source.parentColumn, parent.id)
      .order("position")
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<OrderedRow<T>[], { merge: false }>();
  });
  const otherRows = [...savedRows];
  const otherPrevious = [...(previous ?? [])];
  const keptRows: (T & { id: string; position: number | null })[] = [];

  for (const item of next) {
    const key = toKey(item);
    const isSame = (other: T) => {
      return toKey(other) === key;
    };
    const savedRow = take(otherRows, isSame);
    const isInPrevious = take(otherPrevious, isSame) !== undefined;

    if (savedRow) {
      keptRows.push(savedRow);
    } else if (!isInPrevious) {
      keptRows.push({ ...item, id: randomUUID(), position: null });
    }
  }

  const removedIds: string[] = [];

  for (const row of otherRows) {
    const key = toKey(row);
    const isInPrevious =
      take(otherPrevious, (other) => {
        return toKey(other) === key;
      }) !== undefined;

    if (previous === null || isInPrevious) {
      removedIds.push(row.id);
    } else {
      keptRows.push(row);
    }
  }

  const changedRows = keptRows.flatMap((row, position) => {
    return row.position === position
      ? []
      : [{ ...row, position, [source.parentColumn]: parent.id, pet_id: parent.petId }];
  });

  // 途中で切れても書いたものがなくならないように、消すのはあとにする
  if (changedRows.length > 0) {
    await sendRequest(supabase.from(source.table).upsert(changedRows));
  }

  if (removedIds.length > 0) {
    await sendRequest(supabase.from(source.table).delete().in("id", removedIds));
  }
};

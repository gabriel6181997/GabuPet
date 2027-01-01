import { type RecordKind } from "./record-queries";
import { useRecords } from "./records-provider";
import { type RecordStatus } from "./use-record-collection";

// 先にあるものを優先する。1つでも読めていなければ、画面では「読めた」としない
const statusOrder = ["failed", "offline", "loading", "ready"] as const satisfies readonly RecordStatus[];

/** 画面で使う種類の記録が、すべて読めたか。reload は、読めていない種類だけを読み直す */
export const useRecordsStatus = (kinds: readonly RecordKind[]) => {
  const records = useRecords();
  const collections = kinds.map((kind) => {
    return records[kind];
  });
  const status: RecordStatus =
    statusOrder.find((candidate) => {
      return collections.some((collection) => {
        return collection.status === candidate;
      });
    }) ?? "ready";

  const reload = () => {
    for (const collection of collections) {
      if (collection.status !== "ready") {
        collection.reload();
      }
    }
  };

  return { status, reload };
};

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { type PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";

import { photoKey, queryClient } from "./query-client";

/** 端末に残す写しの版。記録の型（src/records/models.ts など）を変えたら上げる。古い形の写しは捨て、サーバーから読む */
const copyVersion = "1";

const persister = createAsyncStoragePersister({ storage: AsyncStorage, key: "queryCopy" });

/** 読んだデータの写しを端末に残す。電波がなくても、前に読んだ記録を出せるようにする */
export const copyOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister,
  buster: copyVersion,
  maxAge: Infinity,
  dehydrateOptions: {
    // 保存の途中でアプリを閉じた変更は残さない。残すと、次に開いたときに、保存中のまま終わらなくなる
    shouldDehydrateMutation: () => {
      return false;
    },
    // 初めの設定では、読み直しに失敗したデータが写しから消える。
    // 写真は残さない。Android では、写し全体が約2MBを超えると読めなくなる
    shouldDehydrateQuery: (query) => {
      return query.state.data !== undefined && query.queryKey[0] !== photoKey;
    },
  },
};

/** 読んだデータと端末の写しを消す。写しを先に消すと、空の写しが残る */
export const clearQueries = () => {
  queryClient.clear();

  void Promise.resolve(persister.removeClient()).catch((error: unknown) => {
    console.warn("端末に残した記録を消せませんでした", error);
  });
};

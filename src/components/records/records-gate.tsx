import { type PropsWithChildren } from "react";
import { ActivityIndicator, View } from "react-native";

import { ErrorState } from "@/components/ui/error-state";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type RecordKind } from "@/records/record-queries";
import { useRecordsStatus } from "@/records/use-records-status";

type RecordsGateProps = PropsWithChildren<{
  /** 中身を出すために、読めている必要がある記録 */
  kinds: readonly RecordKind[];
  /** 画面の全体を包むときに渡す。読めるまでの間、この見出しの画面を出す */
  screenTitle?: string;
}>;

/** 記録が読めてから中身を出す。読めなかった記録を「記録なし」や「見つかりません」と出さないために使う */
export const RecordsGate = (props: RecordsGateProps) => {
  const { status, reload } = useRecordsStatus(props.kinds);

  if (status === "ready") {
    return props.children;
  }

  const handleRetry = () => {
    reload();
  };

  const state =
    status === "loading" ? (
      <View className="items-center py-10">
        <ActivityIndicator colorClassName="accent-primary" size="large" />
      </View>
    ) : (
      <ErrorState kind={status === "offline" ? "offline" : "load"} onRetry={handleRetry} />
    );

  return props.screenTitle === undefined ? (
    state
  ) : (
    <Screen header={<ScreenHeader title={props.screenTitle} />}>{state}</Screen>
  );
};

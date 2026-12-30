import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

const VaccinesScanScreen = () => {
  return (
    <PlaceholderScreen
      number="12c"
      title="読み取り結果の確認"
      actions={[
        {
          label: "保存",
          onPress: () => {
            // 「＋」から来たときは一覧が履歴になく、dismissTo だけだと記録の画面が残るので、先に1つ戻る
            if (router.canGoBack()) {
              router.back();
            }
            router.dismissTo("/vaccines");
          },
        },
      ]}
    />
  );
};

export default VaccinesScanScreen;

import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";

import { ErrorMessage } from "@/components/ui/error-message";
import { Icon } from "@/components/ui/icon";
import { type ScanErrorKey } from "@/records/vaccines/read-certificate";

type ScanNoticeProps = {
  status: "reading" | "done" | "failed";
  /** 読み取れた項目の数 */
  count: number;
  errorKey: ScanErrorKey | null;
};

/** 証明書の読み取り中・読み取った項目の数・失敗のお知らせ */
export const ScanNotice = (props: ScanNoticeProps) => {
  const { t } = useTranslation();
  const isReading = props.status === "reading";

  // 1つも読み取れなかったときも、手で入力してもらう
  if (props.status === "failed" || (!isReading && props.count === 0)) {
    return <ErrorMessage message={t(props.errorKey ?? "error.scan")} />;
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2.5 rounded-[20px] bg-vaccine-soft px-3.5 py-3"
    >
      {isReading ? (
        <ActivityIndicator colorClassName="accent-vaccine" />
      ) : (
        <Icon name="check" size={20} colorClassName="accent-vaccine" />
      )}
      <Text className="flex-1 font-rounded-bold text-[13px] leading-[21px] text-vaccine">
        {isReading ? t("vaccine.scan.reading") : t("vaccine.scan.found", { count: props.count })}
      </Text>
    </View>
  );
};

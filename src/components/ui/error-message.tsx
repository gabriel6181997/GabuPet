import { Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";

type ErrorMessageProps = {
  message: string;
};

/** 保存やログインに失敗したときに、ボタンの近くに出す帯 */
export const ErrorMessage = (props: ErrorMessageProps) => {
  return (
    <View
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2 self-stretch rounded-[14px] bg-danger-soft px-3.5 py-3"
      role="alert"
    >
      <Icon name="alert" size={20} colorClassName="accent-danger" />
      <Text className="flex-1 font-rounded-bold text-[13px] text-foreground">{props.message}</Text>
    </View>
  );
};

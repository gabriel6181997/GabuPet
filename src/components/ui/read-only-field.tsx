import { Text, View } from "react-native";

import { FormField } from "@/components/ui/form-field";

type ReadOnlyFieldProps = { label: string; value: string };

/** 自動で決まる値を、入力欄の並びの中に出す。押せる欄と見分けられるように、背景に色をつける */
export const ReadOnlyField = (props: ReadOnlyFieldProps) => {
  return (
    <FormField label={props.label}>
      <View
        accessibilityLabel={`${props.label} ${props.value}`}
        accessible
        className="min-h-[50px] justify-center rounded-[14px] bg-surface-muted px-4"
      >
        <Text className="font-rounded-medium text-[15px] text-foreground">{props.value}</Text>
      </View>
    </FormField>
  );
};

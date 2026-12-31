import { type Control, useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, type TextInputInstance, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";
import { useFieldError } from "@/hooks/use-field-error";
import {
  formatWeightInput,
  stepWeight,
  WEIGHT_STEP_KG,
  type WeightFormInput,
  type WeightFormValues,
} from "@/records/weights/weight-form-schema";

type StepButtonProps = { icon: IconName; label: string; onPress: () => void };

const StepButton = (props: StepButtonProps) => {
  return (
    <Pressable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      className="size-12 items-center justify-center rounded-full bg-surface active:opacity-60"
      onPress={props.onPress}
    >
      <Icon name={props.icon} size={22} colorClassName="accent-weight" />
    </Pressable>
  );
};

type WeightStepperProps = {
  control: Control<WeightFormInput, unknown, WeightFormValues>;
  /** 前回の体重 */
  hint?: string;
};

/** 体重の大きな入力欄。±のボタンで少しずつ変えるか、数字を押して直接入れる */
export const WeightStepper = (props: WeightStepperProps) => {
  const { t } = useTranslation();
  const { field, fieldState } = useController({ control: props.control, name: "weightKg" });
  const error = useFieldError(fieldState.error);
  // 100.25 のような長い数字は、±のボタンの間に収まる大きさにする
  const size =
    field.value.length > 5 ? { text: "text-[38px]", digit: 22, dot: 11 } : { text: "text-[52px]", digit: 30, dot: 15 };
  // 入力欄は中身に合わせて縮まないので、文字数から幅を決めて kg をすぐ横に置く
  const digitCount = field.value.replace(".", "").length;
  const width = Math.max(digitCount, 2) * size.digit + (field.value.length - digitCount) * size.dot;

  // 入力チェックに失敗したときに、カーソルを移せるようにする
  const handleInputRef = (input: TextInputInstance | null) => {
    field.ref(input);
  };

  const handleChangeText = (text: string) => {
    field.onChange(formatWeightInput(text));
  };

  const handleBlur = () => {
    field.onBlur();
  };

  const handleDecrease = () => {
    field.onChange(stepWeight(field.value, -WEIGHT_STEP_KG));
  };

  const handleIncrease = () => {
    field.onChange(stepWeight(field.value, WEIGHT_STEP_KG));
  };

  return (
    <View className="items-center gap-3 rounded-[20px] bg-weight-soft px-4 py-6">
      <View className="flex-row items-center gap-3">
        <StepButton icon="minus" label={t("weight.decrease")} onPress={handleDecrease} />
        <View className="flex-row items-baseline gap-1">
          <TextInput
            ref={handleInputRef}
            accessibilityHint={error}
            accessibilityLabel={t("weight.title")}
            className={`p-0 text-center font-number text-foreground outline-none ${size.text}`}
            keyboardType="decimal-pad"
            maxFontSizeMultiplier={1}
            placeholder="0"
            placeholderTextColorClassName="accent-foreground-muted"
            selectTextOnFocus
            style={{ width }}
            value={field.value}
            onBlur={handleBlur}
            onChangeText={handleChangeText}
          />
          <Text className="font-rounded-bold text-xl text-foreground-sub">kg</Text>
        </View>
        <StepButton icon="plus" label={t("weight.increase")} onPress={handleIncrease} />
      </View>
      {error !== undefined ? (
        <Text accessibilityLiveRegion="polite" className="font-rounded-bold text-xs text-danger">
          {error}
        </Text>
      ) : (
        props.hint !== undefined && <Text className="font-rounded-bold text-xs text-weight">{props.hint}</Text>
      )}
    </View>
  );
};

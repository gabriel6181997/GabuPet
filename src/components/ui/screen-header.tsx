import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { goBack } from "@/utils/go-back";

type ScreenHeaderProps = {
  /** 見出しを画面の中に大きく出すときは渡さない */
  title?: string;
  /** 右上の文字のボタン（「＋追加」「編集」など） */
  actionLabel?: string;
  onActionPress?: () => void;
  hasBackButton?: boolean;
  onBackPress?: () => void;
  isWhite?: boolean;
};

/** 戻るボタンのある画面のヘッダー */
export const ScreenHeader = (props: ScreenHeaderProps) => {
  const { t } = useTranslation();
  const hasBackButton = props.hasBackButton ?? true;

  return (
    <View
      className={`flex-row items-center gap-1 ${props.isWhite ? "bg-surface" : "bg-background"} pt-safe-offset-2 pr-5 pb-2.5 ${hasBackButton ? "pl-2" : "pl-6"}`}
    >
      {hasBackButton && (
        <Pressable
          accessibilityLabel={t("common.back")}
          accessibilityRole="button"
          className="size-11 items-center justify-center active:opacity-60"
          onPress={props.onBackPress ?? goBack}
        >
          <Icon name="chevronLeft" colorClassName="accent-foreground" />
        </Pressable>
      )}
      <View className="min-h-11 flex-1 justify-center">
        {props.title !== undefined && (
          <Text accessibilityRole="header" className="font-rounded-extrabold text-lg text-foreground" numberOfLines={1}>
            {props.title}
          </Text>
        )}
      </View>
      {props.actionLabel !== undefined && (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center px-1 active:opacity-60"
          onPress={props.onActionPress}
        >
          <Text className="font-rounded-extrabold text-[15px] text-primary">{props.actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
};

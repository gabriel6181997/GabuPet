import { type Href, router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

type PlaceholderAction = { label: string } & ({ href: Href } | { onPress: () => void });

type PlaceholderScreenProps = {
  /** デザインカンプの番号 */
  number: string;
  title: string;
  actions: PlaceholderAction[];
  hasBackButton?: boolean;
  isSheet?: boolean;
};

const handleBackPress = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/");
  }
};

// 画面の移動を確かめるための仮の画面。本物の画面を作ったら置き換え、全部なくなったら消す
export const PlaceholderScreen = (props: PlaceholderScreenProps) => {
  const hasBackButton = (props.hasBackButton ?? true) && !props.isSheet;

  const content = (
    <>
      {hasBackButton && (
        <Pressable accessibilityRole="button" className="min-h-11 justify-center self-start" onPress={handleBackPress}>
          <Text className="font-rounded-bold text-base text-foreground-sub">‹ 戻る</Text>
        </Pressable>
      )}
      <Text className="font-rounded-medium text-sm text-foreground-muted">{props.number}</Text>
      <Text accessibilityRole="header" className="font-rounded-black text-2xl text-foreground">
        {props.title}
      </Text>
      {props.actions.map((action) => {
        const handlePress = () => {
          if ("href" in action) {
            router.push(action.href);
          } else {
            action.onPress();
          }
        };

        return (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            className="min-h-12 justify-center rounded-2xl border border-border bg-surface px-4 active:bg-surface-muted"
            onPress={handlePress}
          >
            <Text className="font-rounded-bold text-base text-foreground">{action.label}</Text>
          </Pressable>
        );
      })}
    </>
  );

  // 高さを中身に合わせるシートでは、画面いっぱいに広がる ScrollView を使えない
  if (props.isSheet) {
    return <View className="gap-3 bg-background p-6 pb-safe-offset-6">{content}</View>;
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-3 px-6 pt-safe-offset-4 pb-safe-offset-6"
    >
      {content}
    </ScrollView>
  );
};

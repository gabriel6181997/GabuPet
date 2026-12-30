import { type Href, router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TabScreenHeader } from "@/components/ui/tab-screen-header";

type PlaceholderAction = { label: string } & ({ href: Href } | { onPress: () => void });

type PlaceholderScreenProps = {
  /** デザインカンプの番号 */
  number: string;
  title: string;
  actions: PlaceholderAction[];
  hasBackButton?: boolean;
  isSheet?: boolean;
  isTab?: boolean;
};

// 画面の移動を確かめるための仮の画面。本物の画面を作ったら置き換え、全部なくなったら消す
export const PlaceholderScreen = (props: PlaceholderScreenProps) => {
  const hasBackButton = props.hasBackButton ?? true;

  const actions = (
    <>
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

  // 高さを中身に合わせるシートでは、画面いっぱいに広がる Screen を使えない
  if (props.isSheet) {
    return (
      <View className="gap-3 bg-background p-6 pb-safe-offset-6">
        <Text className="font-rounded-medium text-sm text-foreground-muted">{props.number}</Text>
        <Text accessibilityRole="header" className="font-rounded-black text-lg text-foreground">
          {props.title}
        </Text>
        {actions}
      </View>
    );
  }

  return (
    <Screen
      header={
        props.isTab ? (
          <TabScreenHeader subtitle={props.number} title={props.title} />
        ) : (
          <ScreenHeader hasBackButton={hasBackButton} title={props.title} />
        )
      }
      isTab={props.isTab}
    >
      {!props.isTab && <Text className="font-rounded-medium text-sm text-foreground-muted">{props.number}</Text>}
      {actions}
    </Screen>
  );
};

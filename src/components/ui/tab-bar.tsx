import { router } from "expo-router";
import { type BottomTabBarProps } from "expo-router/js-tabs";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

type TabName = "index" | "records" | "vet-notes" | "settings";

const tabs = {
  index: { icon: "home", labelKey: "tabs.home" },
  records: { icon: "records", labelKey: "tabs.records" },
  "vet-notes": { icon: "vetNote", labelKey: "tabs.vetNotes" },
  settings: { icon: "settings", labelKey: "tabs.settings" },
} as const satisfies Record<TabName, { icon: IconName; labelKey: string }>;

const handleAddPress = () => {
  router.push("/add");
};

// 「＋」はタブの画面ではなくシートを開くボタンなので、標準のタブバーを使わずに真ん中へ入れる
export const TabBar = (props: BottomTabBarProps) => {
  const { t } = useTranslation();

  return (
    <View className="bg-background">
      <View
        accessibilityLabel={t("tabs.mainMenu")}
        accessibilityRole="tablist"
        className="flex-row items-center justify-between rounded-t-3xl border border-b-0 border-border bg-surface px-3 pt-2 pb-safe-or-5"
      >
        {props.state.routes.map((route, index) => {
          const tab = tabs[route.name as TabName];
          const isFocused = props.state.index === index;

          const handleTabPress = () => {
            const event = props.emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });

            if (!isFocused && !event.defaultPrevented) {
              props.navigateToTab(route.key);
            }
          };

          return (
            <Fragment key={route.key}>
              {route.name === "vet-notes" && (
                <Pressable
                  accessibilityLabel={t("tabs.add")}
                  accessibilityRole="button"
                  className="size-14.5 items-center justify-center rounded-full bg-accent shadow-[0_4px_10px_rgba(209,105,90,0.35)] active:opacity-80"
                  onPress={handleAddPress}
                >
                  <Icon name="plus" size={28} colorClassName="accent-white" />
                </Pressable>
              )}
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                className="h-13.5 w-16 items-center justify-center gap-0.5"
                onPress={handleTabPress}
              >
                <Icon name={tab.icon} colorClassName={isFocused ? "accent-primary" : "accent-foreground-muted"} />
                <Text
                  className={
                    isFocused
                      ? "font-rounded-bold text-[11px] text-primary"
                      : "font-rounded-medium text-[11px] text-foreground-muted"
                  }
                  numberOfLines={1}
                >
                  {t(tab.labelKey)}
                </Text>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
};

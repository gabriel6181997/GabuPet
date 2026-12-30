import { Tabs } from "expo-router/js-tabs";

import { TabBar } from "@/components/ui/tab-bar";

const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => {
        return <TabBar {...props} />;
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="records" />
      <Tabs.Screen name="vet-notes" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
};

export default TabsLayout;

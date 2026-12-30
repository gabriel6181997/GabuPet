import "../global.css";

import { Stack } from "expo-router";
import { type EdgeInsets, SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

// p-safe などのクラスが iOS・Android でも効くように、ノッチなどの余白を Uniwind に渡す
const handleSafeAreaChange = (data: { insets: EdgeInsets }) => {
  Uniwind.updateInsets(data.insets);
};

const RootLayout = () => {
  return (
    <SafeAreaListener onChange={handleSafeAreaChange}>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaListener>
  );
};

export default RootLayout;

import { Stack } from "expo-router";

import { useStackScreenOptions } from "@/hooks/use-stack-screen-options";

export const unstable_settings = { anchor: "index" };

const AuthLayout = () => {
  return <Stack screenOptions={useStackScreenOptions()} />;
};

export default AuthLayout;

import { router, useLocalSearchParams } from "expo-router";

import { type MedicineTab } from "@/components/medicines/medicine-tabs";

/** 選んでいるタブを URL に持たせる。治療薬を保存したあとに、治療薬のタブを開いて戻れるようにするため */
export const useMedicineTab = () => {
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: MedicineTab = params.tab === "treatment" ? "treatment" : "preventive";

  const handleTabChange = (nextTab: MedicineTab) => {
    router.setParams({ tab: nextTab });
  };

  return { tab, handleTabChange };
};

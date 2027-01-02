import { useTranslation } from "react-i18next";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { type MedicineTab } from "@/records/medicines/use-medicine-tab";

type MedicineTabsProps = {
  value: MedicineTab;
  onChange: (tab: MedicineTab) => void;
};

/** 予防薬と治療薬の切り替え */
export const MedicineTabs = (props: MedicineTabsProps) => {
  const { t } = useTranslation();

  return (
    <SegmentedControl
      accessibilityLabel={t("medicine.title")}
      options={[
        { value: "preventive", label: t("medicine.preventive") },
        { value: "treatment", label: t("medicine.treatment") },
      ]}
      value={props.value}
      onChange={props.onChange}
    />
  );
};

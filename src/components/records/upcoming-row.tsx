import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { RecordRow } from "@/components/records/record-row";
import { useFormatters } from "@/i18n/use-formatters";
import { groomingIcons } from "@/records/record-styles";
import { type UpcomingItem } from "@/records/types";
import { useRecordLabels } from "@/records/use-record-labels";

type UpcomingRowProps = { item: UpcomingItem };

const handlePreventivePress = () => {
  router.push({ pathname: "/medicines", params: { tab: "preventive" } });
};

const handleTreatmentPress = () => {
  router.push({ pathname: "/medicines", params: { tab: "treatment" } });
};

const handleVaccinePress = () => {
  router.push("/vaccines");
};

const handleGroomingPress = () => {
  router.push("/grooming");
};

/** ホームの「次の予定」の1行。種類ごとに出す文と行き先が違う */
export const UpcomingRow = (props: UpcomingRowProps) => {
  const { t } = useTranslation();
  const { formatDate, formatShortDate } = useFormatters();
  const labels = useRecordLabels();
  const item = props.item;
  const dueLabel = labels.getDueLabel(item.dueOn);

  switch (item.type) {
    case "treatment":
      return (
        <RecordRow
          description={t("medicine.treatmentSummary", { dose: t("medicine.perDose", { dose: item.dose }) })}
          title={labels.getNameWithSlot(item.name, item.slot)}
          trailing={labels.getDueTimeLabel(item.dueOn, item.time)}
          trailingClassName="text-medicine"
          type="medicine"
          onPress={handleTreatmentPress}
        />
      );
    case "preventive":
      return (
        <RecordRow
          description={t("medicine.preventiveSummary", { interval: labels.getIntervalLabel(item.intervalMonths) })}
          title={item.name}
          trailing={dueLabel}
          trailingClassName={labels.isDueSoon(item.dueOn) ? "text-primary" : "text-medicine"}
          type="medicine"
          onPress={handlePreventivePress}
        />
      );
    case "vaccine":
      return (
        <RecordRow
          description={formatDate(item.dueOn)}
          title={labels.getVaccineLabel(item.vaccineType)}
          trailing={dueLabel}
          trailingClassName={labels.isOverdue(item.dueOn) ? "text-primary" : "text-vaccine"}
          type="vaccine"
          onPress={handleVaccinePress}
        />
      );
    case "grooming":
      return (
        <RecordRow
          description={t("grooming.lastDone", { date: formatShortDate(item.lastDoneOn) })}
          icon={groomingIcons[item.kind]}
          title={labels.getGroomingLabel(item.kind)}
          trailing={dueLabel}
          trailingClassName={labels.isOverdue(item.dueOn) ? "text-primary" : "text-grooming"}
          type="grooming"
          onPress={handleGroomingPress}
        />
      );
  }
};

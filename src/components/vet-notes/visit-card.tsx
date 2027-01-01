import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { ExpandableText } from "@/components/ui/expandable-text";
import { Icon } from "@/components/ui/icon";
import { SectionCard } from "@/components/vet-notes/section-card";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { type VetVisit } from "@/records/models";

type VisitCardProps = {
  visit: VetVisit;
  onEditPress: () => void;
};

const headingClassName = "font-rounded-bold text-xs text-foreground-sub";

/** 1回の通院メモ */
export const VisitCard = (props: VisitCardProps) => {
  const { t } = useTranslation();
  const { formatDate, formatNumber, formatRecentDate } = useFormatters();
  const today = useToday();
  const visit = props.visit;
  const date = formatRecentDate(visit.visitedOn, today);

  const tests = [
    ...(visit.weightKg === null
      ? []
      : [{ name: t("weight.title"), result: t("common.kg", { value: formatNumber(visit.weightKg) }) }]),
    ...(visit.temperatureC === null
      ? []
      : [
          {
            name: t("vetNote.visit.tempShort"),
            result: t("common.celsius", { value: formatNumber(visit.temperatureC) }),
          },
        ]),
    ...visit.tests,
  ];

  return (
    <SectionCard
      actionLabel={t("common.edit")}
      title={
        visit.clinicName === null
          ? t("vetNote.visit.titleWithDateOnly", { date })
          : t("vetNote.visit.titleWithDate", { date, clinic: visit.clinicName })
      }
      tone="visit"
      onActionPress={props.onEditPress}
    >
      {tests.length > 0 && (
        <View>
          <Text className={headingClassName}>{t("vetNote.visit.tests")}</Text>
          {tests.map((test, index) => {
            return (
              <View
                key={index}
                className={`flex-row justify-between gap-2.5 py-2.5 ${index === 0 ? "" : "border-t border-dashed border-border"}`}
              >
                <Text className="shrink font-rounded-bold text-[13px] text-foreground-sub" numberOfLines={3}>
                  {test.name}
                </Text>
                <ExpandableText
                  className="font-rounded-black text-sm text-foreground"
                  containerClassName="max-w-[70%] shrink"
                  isRightAligned
                  lines={3}
                  text={test.result ?? ""}
                />
              </View>
            );
          })}
        </View>
      )}
      {visit.vetSaid !== null && (
        <View className="gap-2">
          <Text className={headingClassName}>{t("vetNote.visit.vetSaid")}</Text>
          <ExpandableText
            className="font-rounded-medium text-sm leading-[23px] text-foreground"
            lines={6}
            text={visit.vetSaid}
          />
        </View>
      )}
      {visit.nextVisitOn !== null && (
        <View className="flex-row flex-wrap items-center gap-2 rounded-xl bg-vaccine-soft px-3 py-2.5">
          <Icon name="calendar" size={18} colorClassName="accent-vaccine" />
          <Text className="flex-1 font-rounded-bold text-[13px] text-vaccine">{t("vetNote.visit.nextVisit")}</Text>
          <Text className="font-rounded-black text-sm text-vaccine">{formatDate(visit.nextVisitOn)}</Text>
        </View>
      )}
    </SectionCard>
  );
};

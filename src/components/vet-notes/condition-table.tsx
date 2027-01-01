import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { ExpandableText } from "@/components/ui/expandable-text";
import { ConditionMark } from "@/components/vet-notes/condition-mark";
import { useFormatters } from "@/i18n/use-formatters";
import { type ConditionLog } from "@/records/models";
import { conditionLevels } from "@/records/vet-notes/condition-form-schema";
import { useConditionLabels } from "@/records/vet-notes/use-condition-labels";

type ConditionTableProps = {
  /** 新しい順。0件のときは「まだ記録がありません」を出す */
  conditions: readonly ConditionLog[];
  /** 渡すと、行を押せるようになる */
  onRowPress?: (conditionId: string) => void;
};

const headerClassName = "font-rounded-bold text-[11px] text-foreground-sub";

/** 体調の記録の表 */
export const ConditionTable = (props: ConditionTableProps) => {
  const { t } = useTranslation();
  const { formatMonthDay } = useFormatters();
  const { getLevelLabel, getPeriodLabel } = useConditionLabels();
  const isPressable = props.onRowPress !== undefined;

  if (props.conditions.length === 0) {
    return (
      <Text className="py-2 text-center font-rounded-medium text-[13px] text-foreground-muted">
        {t("vetNote.condition.noEntries")}
      </Text>
    );
  }

  return (
    <View className="gap-2.5">
      <View className="flex-row flex-wrap gap-x-2.5 gap-y-1.5">
        {conditionLevels.map((level) => {
          return (
            <View key={level} className="flex-row items-center gap-1">
              <ConditionMark level={level} />
              <Text className={headerClassName}>{getLevelLabel(level)}</Text>
            </View>
          );
        })}
      </View>
      <View>
        <View className="flex-row gap-2 border-b border-border pb-1.5">
          <Text className={`w-12 ${headerClassName}`}>{t("common.date")}</Text>
          <Text className={`w-12 text-center ${headerClassName}`}>{t("vetNote.condition.energy")}</Text>
          <Text className={`w-12 text-center ${headerClassName}`}>{t("vetNote.condition.appetite")}</Text>
          <Text className={`flex-1 ${headerClassName}`}>{t("vetNote.condition.notes")}</Text>
        </View>
        {props.conditions.map((condition, index) => {
          const handlePress = () => {
            props.onRowPress?.(condition.id);
          };

          return (
            <Pressable
              key={condition.id}
              accessibilityHint={isPressable ? t("vetNote.condition.edit") : undefined}
              accessibilityRole={isPressable ? "button" : undefined}
              className={`min-h-11 flex-row gap-2 py-2.5 ${index === 0 ? "" : "border-t border-border"} ${isPressable ? "active:opacity-60" : ""}`}
              disabled={!isPressable}
              onPress={handlePress}
            >
              <View className="w-12 gap-px">
                <Text className="font-rounded-black text-sm text-foreground">{formatMonthDay(condition.loggedOn)}</Text>
                <Text className="font-rounded-bold text-[11px] text-foreground-muted">
                  {getPeriodLabel(condition.period)}
                </Text>
              </View>
              <View className="w-12 items-center">
                <ConditionMark
                  accessibilityLabel={`${t("vetNote.condition.energy")} ${getLevelLabel(condition.energy)}`}
                  level={condition.energy}
                />
              </View>
              <View className="w-12 items-center">
                <ConditionMark
                  accessibilityLabel={`${t("vetNote.condition.appetite")} ${getLevelLabel(condition.appetite)}`}
                  level={condition.appetite}
                />
              </View>
              <ExpandableText
                className="font-rounded-medium text-[13px] leading-5 text-foreground"
                containerClassName="flex-1"
                isInsideButton={isPressable}
                lines={3}
                text={condition.notes ?? ""}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { type VaccineRecord, type WeightRecord } from "@/records/models";
import { useRecordLabels } from "@/records/use-record-labels";
import { sortVaccines } from "@/records/vaccines/vaccine-list";
import { getWeightChange, sortWeights } from "@/records/weights/weight-list";

const CHANGE_MONTHS = 6;

type TileProps = {
  className: string;
  title: string;
  titleClassName: string;
  /** 記録がないときは null */
  value: string | null;
  note: string | null;
};

const Tile = (props: TileProps) => {
  const { t } = useTranslation();

  return (
    <View className={`flex-1 gap-1 rounded-[18px] p-3.5 ${props.className}`}>
      <Text className={`font-rounded-bold text-xs ${props.titleClassName}`}>{props.title}</Text>
      {props.value === null ? (
        <Text className="font-rounded-bold text-[13px] text-foreground-sub">{t("common.noRecords")}</Text>
      ) : (
        <Text adjustsFontSizeToFit className="font-number text-2xl text-foreground" numberOfLines={1}>
          {props.value}
        </Text>
      )}
      {props.note !== null && <Text className="font-rounded-bold text-[11px] text-foreground-sub">{props.note}</Text>}
    </View>
  );
};

type HealthTilesProps = {
  weights: readonly WeightRecord[];
  vaccines: readonly VaccineRecord[];
};

/** 最新の体重と、前回のワクチン */
export const HealthTiles = (props: HealthTilesProps) => {
  const { t } = useTranslation();
  const { formatDiff, formatNumber, formatNumericDate } = useFormatters();
  const { getVaccineLabel } = useRecordLabels();
  const today = useToday();
  const weight = sortWeights(props.weights).at(-1);
  const change = getWeightChange(props.weights, today, CHANGE_MONTHS);
  const vaccine = sortVaccines(props.vaccines).at(0);

  return (
    <View className="flex-row gap-2.5">
      <Tile
        className="bg-weight-soft"
        note={change === null ? null : t("weight.inMonths", { months: CHANGE_MONTHS, diff: formatDiff(change) })}
        title={t("weight.title")}
        titleClassName="text-weight"
        value={weight ? t("common.kg", { value: formatNumber(weight.weightKg) }) : null}
      />
      <Tile
        className="bg-vaccine-soft"
        note={vaccine ? getVaccineLabel(vaccine.vaccineType) : null}
        title={t("vetView.lastVaccine")}
        titleClassName="text-vaccine"
        value={vaccine ? formatNumericDate(vaccine.administeredOn) : null}
      />
    </View>
  );
};

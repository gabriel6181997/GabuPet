import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type LayoutChangeEvent, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { useCSSVariable } from "uniwind";

import { useFormatters } from "@/i18n/use-formatters";
import { type WeightRecord } from "@/records/models";
import { getWeightChart, getWeightTicks } from "@/records/weights/weight-chart";

type WeightChartProps = {
  /** 測った日の古い順。1件以上 */
  records: readonly WeightRecord[];
  accessibilityLabel: string;
};

const PLOT_HEIGHT = 108;
const Y_LABEL_WIDTH = 34;
// 日付の目盛りの幅。両端の日付が切れないように、左右に半分ずつ空ける
const X_LABEL_WIDTH = 46;
const SIDE_SPACE = X_LABEL_WIDTH / 2;
const POINT_RADIUS = 5;
const LATEST_POINT_RADIUS = 7;
// 一番上の点の丸が切れないように空ける高さ
const OVERFLOW_TOP = 10;

/** 体重の折れ線グラフ。記録が混み合うときは、1週間か1か月ごとの平均の線になる */
export const WeightChart = (props: WeightChartProps) => {
  const { t } = useTranslation();
  const { formatMonthDay, formatYearMonth, formatNumber } = useFormatters();
  const [width, setWidth] = useState(0);
  const [accent, surface, border, labelColor, labelFont] = useCSSVariable([
    "--color-accent",
    "--color-surface",
    "--color-border",
    "--color-foreground-sub",
    "--font-rounded-bold",
  ]).map(String);
  const plotWidth = width - Y_LABEL_WIDTH - SIDE_SPACE * 2;
  const chart = plotWidth > 0 ? getWeightChart(props.records, plotWidth, X_LABEL_WIDTH) : null;

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const renderChart = ({ points, dayWidth, averageUnit, isLong, dateTicks }: ReturnType<typeof getWeightChart>) => {
    const ticks = getWeightTicks(
      props.records.map((record) => {
        return record.weightKg;
      }),
    );
    const lowest = ticks[0];
    const hasDecimalTick = ticks.some((tick) => {
      return !Number.isInteger(tick);
    });
    const formatLabel = isLong ? formatYearMonth : formatMonthDay;

    // 丸の直径より点の間隔（平均）が狭いと、丸が重なって白い帯に見えるので、線と最新の点だけにする。
    // 平均の点も、測った記録に見えないように出さない
    const isCrowded = averageUnit !== null || plotWidth / Math.max(points.length - 1, 1) < POINT_RADIUS * 2;

    // 全部の点に x を渡したときだけ、日付の間隔どおりに並ぶ（1つでも欠けると等間隔になる）
    const data = points.map((point, index) => {
      return {
        value: point.weightKg,
        x: point.day,
        // 何も渡さないと、日付の代わりに x の数字が出てしまう
        labelComponent: () => {
          return null;
        },
        hideDataPoint: isCrowded && index !== points.length - 1,
        dataPointRadius: index === points.length - 1 ? LATEST_POINT_RADIUS : POINT_RADIUS,
      };
    });
    // 最新の点のほかは、小さい白い点を重ねて白抜きの丸に見せる。
    // 点を自作する customDataPoint は x に対応しておらず、点が線からずれるので使わない
    const pointHoles = data.map((item, index) => {
      return { value: item.value, x: item.x, hideDataPoint: isCrowded || index === data.length - 1 };
    });

    return (
      <>
        <LineChart
          // 塗りの形が前の期間のまま残ることがあるので、点が変わったら作り直す
          key={points
            .map((point) => {
              return `${point.day}:${point.weightKg}`;
            })
            .join()}
          areaChart1
          color={accent}
          color2="transparent"
          data={data}
          data2={pointHoles}
          dataPointsColor={accent}
          dataPointsColor2={surface}
          dataPointsRadius2={POINT_RADIUS - 2}
          disableScroll
          endFillColor={accent}
          endOpacity={0.12}
          endSpacing={SIDE_SPACE}
          height={PLOT_HEIGHT}
          initialSpacing={SIDE_SPACE}
          maxValue={ticks[ticks.length - 1] - lowest}
          noOfSections={ticks.length - 1}
          overflowTop={OVERFLOW_TOP}
          rulesColor={border}
          rulesLength={plotWidth + SIDE_SPACE * 2}
          rulesType="dashed"
          // 点の位置は xScale で決まる。spacing は塗りの右端の計算に使われるので、最後の点に合わせる
          spacing={plotWidth / Math.max(points.length - 1, 1)}
          startFillColor={accent}
          startOpacity={0.12}
          thickness={3}
          width={plotWidth + SIDE_SPACE * 2}
          xAxisThickness={0}
          xScale={dayWidth}
          yAxisLabelTexts={ticks.map((tick) => {
            return hasDecimalTick ? tick.toFixed(1) : formatNumber(tick);
          })}
          yAxisLabelWidth={Y_LABEL_WIDTH}
          yAxisOffset={lowest}
          yAxisTextStyle={{ color: labelColor, fontFamily: labelFont, fontSize: 10 }}
          yAxisThickness={0}
        />
        {/* グラフの部品の目盛りは点の位置にしか置けないので、自分で並べる */}
        {dateTicks.map((tick) => {
          return (
            <Text
              key={tick.date}
              className="absolute text-center font-rounded-bold text-[10px] text-foreground-sub"
              style={{
                left: Y_LABEL_WIDTH + SIDE_SPACE + tick.day * dayWidth - X_LABEL_WIDTH / 2,
                top: OVERFLOW_TOP + PLOT_HEIGHT + 3,
                width: X_LABEL_WIDTH,
              }}
            >
              {formatLabel(tick.date)}
            </Text>
          );
        })}
      </>
    );
  };

  return (
    <>
      <View
        accessibilityLabel={props.accessibilityLabel}
        accessibilityRole="image"
        accessible
        className="h-36"
        onLayout={handleLayout}
      >
        {chart && renderChart(chart)}
      </View>
      {chart !== null && chart.averageUnit !== null && (
        <Text className="-mt-3 text-center font-rounded-bold text-[11px] text-foreground-sub">
          {chart.averageUnit === "week" ? t("weight.weeklyAverage") : t("weight.monthlyAverage")}
        </Text>
      )}
    </>
  );
};

import { useState } from "react";
import { type LayoutChangeEvent, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { useCSSVariable } from "uniwind";

import { useFormatters } from "@/i18n/use-formatters";
import { type WeightRecord } from "@/records/models";
import { getWeightChartPoints, getWeightTicks } from "@/records/weights/weight-chart";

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
const MAX_MONTH_DAY_RANGE = 366;

/** 体重の折れ線グラフ */
export const WeightChart = (props: WeightChartProps) => {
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

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const renderChart = () => {
    const { points, dayWidth } = getWeightChartPoints(props.records, plotWidth, X_LABEL_WIDTH);
    const ticks = getWeightTicks(
      props.records.map((record) => {
        return record.weightKg;
      }),
    );
    const lowest = ticks[0];
    const hasDecimalTick = ticks.some((tick) => {
      return !Number.isInteger(tick);
    });
    const totalDays = points[points.length - 1].day;
    // 1年を超えると同じ「月/日」が何度も出るので、「年/月」にする
    const formatLabel = totalDays > MAX_MONTH_DAY_RANGE ? formatYearMonth : formatMonthDay;

    // 丸の直径より点の間隔（平均）が狭いと、丸が重なって白い帯に見えるので、線と最新の点だけにする
    const isCrowded = plotWidth / Math.max(points.length - 1, 1) < POINT_RADIUS * 2;

    // 全部の点に x を渡したときだけ、日付の間隔どおりに並ぶ（1つでも欠けると等間隔になる）
    const data = points.map((point, index) => {
      return {
        value: point.weightKg,
        x: point.day,
        // label を使うと、出さない目盛りに x の数字が出てしまうので、部品を渡す
        labelComponent: () => {
          return point.hasLabel ? (
            <View className="items-center">
              <Text
                className="text-center font-rounded-bold text-[10px] text-foreground-sub"
                style={{ width: X_LABEL_WIDTH }}
              >
                {formatLabel(point.measuredOn)}
              </Text>
            </View>
          ) : null;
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
      <LineChart
        // 塗りの形が前の期間のまま残ることがあるので、点が変わったら作り直す
        key={points
          .map((point) => {
            return `${point.measuredOn}:${point.weightKg}`;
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
        overflowTop={10}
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
    );
  };

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="image"
      accessible
      className="h-36"
      onLayout={handleLayout}
    >
      {plotWidth > 0 && renderChart()}
    </View>
  );
};

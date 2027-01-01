import { useState } from "react";
import { useTranslation } from "react-i18next";
import { type LayoutChangeEvent, Pressable, Text, useWindowDimensions, View } from "react-native";

type ExpandableTextProps = {
  text: string;
  /** 閉じているときに見せる行数 */
  lines: number;
  /** 文字の見た目。幅や余白は containerClassName に書く */
  className: string;
  containerClassName?: string;
  /** 検査の結果のように、文章を右にそろえるときに渡す */
  isRightAligned?: boolean;
  /** 押せる行の中に置くときに渡す。ボタンの中にボタンを入れられないので、「続きを読む」をボタンとして扱わない */
  isInsideButton?: boolean;
};

// 高さの端数の違いで、省略していないのに「続きを読む」を出さないようにする
const HEIGHT_TOLERANCE = 2;

const ExpandableTextBody = (props: ExpandableTextProps) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [shortHeight, setShortHeight] = useState<number | null>(null);
  const [fullHeight, setFullHeight] = useState<number | null>(null);
  const textClassName = `${props.className} ${props.isRightAligned ? "text-right" : ""}`;
  const isMeasured = shortHeight !== null && fullHeight !== null;
  const isLong = isMeasured && fullHeight > shortHeight + HEIGHT_TOLERANCE;

  const handleShortLayout = (event: LayoutChangeEvent) => {
    // 開いたあとの高さは、比べるのに使わない
    if (!isExpanded) {
      setShortHeight(event.nativeEvent.layout.height);
    }
  };

  const handleFullLayout = (event: LayoutChangeEvent) => {
    setFullHeight(event.nativeEvent.layout.height);
  };

  const handleTogglePress = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View className={`overflow-hidden ${props.containerClassName ?? ""}`}>
      <Text className={textClassName} numberOfLines={isExpanded ? undefined : props.lines} onLayout={handleShortLayout}>
        {props.text}
      </Text>
      {/* 省略されたかどうかは、どの端末でも同じように調べる方法がないので、全文の高さと比べる。比べ終わったら消す */}
      {!isMeasured && (
        <Text
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 opacity-0 ${textClassName}`}
          onLayout={handleFullLayout}
        >
          {props.text}
        </Text>
      )}
      {isLong && (
        <Pressable
          accessibilityRole={props.isInsideButton ? undefined : "button"}
          aria-expanded={props.isInsideButton ? undefined : isExpanded}
          className={`min-h-8 justify-center active:opacity-60 ${props.isRightAligned ? "self-end" : "self-start"}`}
          hitSlop={6}
          onPress={handleTogglePress}
        >
          <Text className="font-rounded-bold text-[13px] text-primary">
            {isExpanded ? t("common.close") : t("common.readMore")}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

/** 長い文章を数行だけ見せ、「続きを読む」で全文を出す */
export const ExpandableText = (props: ExpandableTextProps) => {
  const { width, fontScale } = useWindowDimensions();

  // 文章や画面の幅、文字の大きさが変わったら、省略されるかを調べ直す
  return <ExpandableTextBody key={`${width}-${fontScale}-${props.text}`} {...props} />;
};

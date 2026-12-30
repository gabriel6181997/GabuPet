import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";

type ToggleSwitchProps = {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  /** 何のスイッチか。画面の文字とは別に、読み上げで使う */
  accessibilityLabel: string;
  isDisabled?: boolean;
};

// つまみの動く幅 = 52（全体）- 26（つまみ）- 3 × 2（内側の余白）
const KNOB_TRAVEL = 20;

export const ToggleSwitch = (props: ToggleSwitchProps) => {
  const isOn = props.isOn;
  const knobStyle = useAnimatedStyle(() => {
    return { transform: [{ translateX: withTiming(isOn ? KNOB_TRAVEL : 0, { duration: 150 }) }] };
  });

  const handlePress = () => {
    props.onChange(!isOn);
  };

  return (
    <Pressable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn, disabled: props.isDisabled }}
      className={`h-8 w-13 justify-center rounded-full p-[3px] disabled:opacity-50 ${isOn ? "bg-accent" : "bg-border"}`}
      disabled={props.isDisabled}
      hitSlop={8}
      onPress={handlePress}
    >
      <Animated.View style={knobStyle}>
        <View className="size-6.5 rounded-full bg-white" />
      </Animated.View>
    </Pressable>
  );
};

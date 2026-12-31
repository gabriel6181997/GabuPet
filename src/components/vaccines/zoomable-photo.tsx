import { useState } from "react";
import { Image, type ImageSourcePropType, type LayoutChangeEvent, StyleSheet } from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

type ZoomablePhotoProps = {
  photo: ImageSourcePropType;
  accessibilityLabel: string;
};

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;

const clamp = (value: number, limit: number) => {
  "worklet";

  return Math.min(limit, Math.max(-limit, value));
};

/** 2本の指で拡大し、拡大している間は指で動かせる写真。2回続けて押しても拡大・縮小できる */
export const ZoomablePhoto = (props: ZoomablePhotoProps) => {
  // 拡大していないときは、写真の上でも画面を上下にスクロールできるようにする
  const [isZoomed, setIsZoomed] = useState(false);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    width.set(event.nativeEvent.layout.width);
    height.set(event.nativeEvent.layout.height);
  };

  /** 写真が枠の外へ出ていかない範囲で動かす */
  const moveTo = (nextX: number, nextY: number) => {
    "worklet";
    x.set(clamp(nextX, (width.get() * (scale.get() - 1)) / 2));
    y.set(clamp(nextY, (height.get() * (scale.get() - 1)) / 2));
  };

  const pinch = usePinchGesture({
    onActivate: () => {
      "worklet";
      startScale.set(scale.get());
    },
    onUpdate: (event) => {
      "worklet";
      scale.set(Math.min(MAX_SCALE, Math.max(1, startScale.get() * event.scale)));
      moveTo(x.get(), y.get());
    },
    onDeactivate: () => {
      "worklet";
      scheduleOnRN(setIsZoomed, scale.get() > 1);
    },
  });

  const pan = usePanGesture({
    enabled: isZoomed,
    onUpdate: (event) => {
      "worklet";
      moveTo(x.get() + event.changeX, y.get() + event.changeY);
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      "worklet";
      const isZoomingIn = scale.get() === 1;
      scale.set(withTiming(isZoomingIn ? DOUBLE_TAP_SCALE : 1));
      x.set(withTiming(0));
      y.set(withTiming(0));
      scheduleOnRN(setIsZoomed, isZoomingIn);
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const animatedStyle = useAnimatedStyle(() => {
    return { transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }] };
  });

  return (
    <GestureHandlerRootView style={styles.root}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.photo, animatedStyle]} onLayout={handleLayout}>
          <Image
            accessibilityLabel={props.accessibilityLabel}
            accessible
            resizeMode="contain"
            source={props.photo}
            style={styles.photo}
          />
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  photo: { width: "100%", height: "100%" },
});

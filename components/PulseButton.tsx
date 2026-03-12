import React, { useEffect } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
  AccessibilityRole,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

interface PulseButtonProps {
  onPress: () => void;
  disabled?: boolean;
  pulsing?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
}

export default function PulseButton({
  onPress,
  disabled = false,
  pulsing = true,
  style,
  children,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = "button",
}: PulseButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    if (pulsing && !disabled) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 900, easing: Easing.out(Easing.ease) }),
          withTiming(1, { duration: 900, easing: Easing.in(Easing.ease) })
        ),
        -1,
        false
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 900, easing: Easing.out(Easing.ease) }),
          withTiming(0.2, { duration: 900, easing: Easing.in(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(1, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [pulsing, disabled, scale, opacity]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    opacity: disabled ? 0.5 : 1,
  }));

  return (
    <Animated.View style={[styles.wrapper, style, buttonStyle]}>
      {pulsing && !disabled && (
        <Animated.View style={[styles.glow, glowStyle]} />
      )}
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        style={styles.button}
        activeOpacity={0.8}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityRole={accessibilityRole}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 50,
    backgroundColor: "#FFD700",
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
});

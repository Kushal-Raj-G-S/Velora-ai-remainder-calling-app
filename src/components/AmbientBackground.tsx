import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { theme } from '../theme';

export const AmbientBackground = () => {
  const orbOne = useSharedValue(0);
  const orbTwo = useSharedValue(0);

  useEffect(() => {
    orbOne.value = withRepeat(
      withTiming(1, { duration: 16000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    orbTwo.value = withRepeat(
      withTiming(1, { duration: 19000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [orbOne, orbTwo]);

  const orbOneStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(orbOne.value, [0, 1], [0, 26]) },
      { translateY: interpolate(orbOne.value, [0, 1], [0, 30]) },
      { scale: interpolate(orbOne.value, [0, 1], [1, 1.08]) },
    ],
    opacity: interpolate(orbOne.value, [0, 1], [0.55, 0.9]),
  }));

  const orbTwoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(orbTwo.value, [0, 1], [0, -22]) },
      { translateY: interpolate(orbTwo.value, [0, 1], [0, -26]) },
      { scale: interpolate(orbTwo.value, [0, 1], [1, 1.12]) },
    ],
    opacity: interpolate(orbTwo.value, [0, 1], [0.4, 0.75]),
  }));

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      <LinearGradient
        colors={[theme.colors.background, '#0F1624', theme.colors.background]}
        style={StyleSheet.absoluteFillObject}
      />
      <Animated.View style={[styles.orb, orbOneStyle]} />
      <Animated.View style={[styles.orbTwo, orbTwoStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    top: -120,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(66, 230, 194, 0.12)',
  },
  orbTwo: {
    position: 'absolute',
    bottom: -140,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(99, 184, 255, 0.1)',
  },
});

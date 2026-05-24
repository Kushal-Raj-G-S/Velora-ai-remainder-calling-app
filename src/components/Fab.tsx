import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
};

export const Fab = ({ label, onPress }: Props) => {
  const scale = useSharedValue(1);

  const onPressIn = () => {
    scale.value = withSpring(0.96);
  };

  const onPressOut = () => {
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <LinearGradient
          colors={[theme.colors.accent, theme.colors.accentAlt]}
          start={{ x: 0.05, y: 0.1 }}
          end={{ x: 0.95, y: 0.9 }}
          style={styles.gradient}
        >
          <AppText variant="small" weight="semiBold">
            {label}
          </AppText>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.layout.radius.pill,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...theme.shadows.glow,
  },
  gradient: {
    borderRadius: theme.layout.radius.pill,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
});

import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
};

export const PrimaryButton = ({ label, onPress, disabled }: Props) => {
  const scale = useSharedValue(1);

  const onPressIn = useCallback(() => {
    scale.value = withTiming(0.98, { duration: 120 });
  }, [scale]);

  const onPressOut = useCallback(() => {
    scale.value = withTiming(1, { duration: 160 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (disabled) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    onPress?.();
  };

  return (
    <Pressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={handlePress}
      disabled={disabled}
    >
      <Animated.View style={[styles.container, disabled && styles.disabled, animatedStyle]}>
        <LinearGradient
          colors={[theme.colors.accent, theme.colors.accentAlt]}
          start={{ x: 0.05, y: 0.1 }}
          end={{ x: 0.95, y: 0.9 }}
          style={styles.gradient}
        >
          <AppText variant="body" weight="semiBold" align="center">
            {label}
          </AppText>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.layout.radius.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...theme.shadows.glow,
  },
  gradient: {
    borderRadius: theme.layout.radius.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  disabled: {
    opacity: 0.6,
  },
});

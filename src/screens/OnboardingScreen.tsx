import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '../components/AppText';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { theme } from '../theme';

type Props = {
  onDone: () => void;
};

const cards = [
  {
    title: 'Set reminders. Get AI voice calls.',
    detail: 'Susan places a calm, precise call when time matters most.',
  },
  {
    title: 'Own your attention.',
    detail: 'Priority-aware calls, delivered with certainty and clarity.',
  },
  {
    title: 'Designed for calm control.',
    detail: 'A focused space for every reminder and call outcome.',
  },
];

const OnboardingCard = ({
  title,
  detail,
  delay,
}: {
  title: string;
  detail: string;
  delay: number;
}) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      progress.value = withTiming(1, { duration: 500 });
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        translateY: (1 - progress.value) * 12,
      },
    ],
  }));

  return (
    <Animated.View
      style={[styles.card, animatedStyle]}
    >
      <AppText variant="h3" weight="semiBold">
        {title}
      </AppText>
      <AppText variant="small" color={theme.colors.textSecondary}>
        {detail}
      </AppText>
    </Animated.View>
  );
};

export const OnboardingScreen = ({ onDone }: Props) => {
  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.logo}>
          <AppText variant="h3" weight="bold">
            S
          </AppText>
        </View>
        <AppText variant="h1" weight="bold">
          Susan
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Voice reminders, elevated.
        </AppText>
      </View>

      <View style={styles.cards}>
        {cards.map((card, index) => (
          <OnboardingCard
            key={card.title}
            title={card.title}
            detail={card.detail}
            delay={index * 120}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <AppText variant="small" color={theme.colors.textMuted}>
          By continuing, you agree to receive reminder calls.
        </AppText>
        <PrimaryButton label="Get started" onPress={onDone} />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cards: {
    marginTop: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.layout.radius.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    gap: 8,
  },
  footer: {
    marginTop: 'auto',
    gap: theme.spacing.md,
  },
});

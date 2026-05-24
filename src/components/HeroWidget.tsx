import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';

import { AppText } from './AppText';
import { theme } from '../theme';
import { Reminder } from '../types/reminder';
import { formatDateTime, formatRepeatRule } from '../utils/format';

type Props = {
  reminder?: Reminder;
  timeZone?: string;
};

const getCountdownLabel = (scheduledAt?: string) => {
  if (!scheduledAt) {
    return 'No upcoming reminders';
  }

  const target = new Date(scheduledAt);
  if (Number.isNaN(target.getTime())) {
    return 'Upcoming';
  }

  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) {
    return 'Due now';
  }

  const minutes = Math.round(diffMs / 60000);
  if (minutes < 60) {
    return `In ${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours < 24) {
    return `In ${hours}h ${remaining}m`;
  }

  const days = Math.ceil(hours / 24);
  return `In ${days}d`;
};

export const HeroWidget = ({ reminder, timeZone }: Props) => {
  const title = reminder?.title ?? 'No upcoming reminders';
  const countdown = getCountdownLabel(reminder?.scheduledAt);
  const primaryDetail = reminder?.scheduledAt
    ? formatDateTime(reminder.scheduledAt, timeZone)
    : 'Create your first reminder to get started.';
  const secondaryDetail = reminder
    ? `Repeat: ${formatRepeatRule(reminder.repeatRule)}`
    : 'Your control center will update automatically.';

  return (
    <LinearGradient
      colors={[theme.colors.surfaceElevated, theme.colors.surface]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <AppText variant="small" color={theme.colors.textMuted} weight="medium">
          Next call
        </AppText>
        <AppText variant="small" color={theme.colors.accent} weight="semiBold">
          {countdown}
        </AppText>
      </View>
      <AppText variant="h1" weight="bold">
        {title}
      </AppText>
      <View style={styles.meta}>
        <AppText variant="small" color={theme.colors.textSecondary}>
          {primaryDetail}
        </AppText>
        <AppText variant="small" color={theme.colors.textSecondary}>
          {secondaryDetail}
        </AppText>
      </View>
      <View style={styles.waveContainer}>
        <Svg width="100%" height="36" viewBox="0 0 320 36">
          <Path
            d="M0 18 Q20 8 40 18 T80 18 T120 18 T160 18 T200 18 T240 18 T280 18 T320 18"
            stroke={theme.colors.accentAlt}
            strokeWidth="2"
            fill="none"
          />
        </Svg>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.layout.radius.xl,
    padding: theme.spacing.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.border,
    ...theme.shadows.soft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  meta: {
    marginTop: theme.spacing.sm,
    gap: 4,
  },
  waveContainer: {
    marginTop: theme.spacing.lg,
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: theme.layout.radius.md,
    padding: theme.spacing.sm,
  },
});

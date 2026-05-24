import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { IconBadge } from './IconBadge';
import { theme } from '../theme';
import { Reminder } from '../types/reminder';
import { formatDateTime, formatRepeatRule, formatStatus } from '../utils/format';

type Props = {
  reminder: Reminder;
  timeZone?: string;
};

export const ReminderListItem = ({ reminder, timeZone }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="h3" weight="semiBold">
          {reminder.title}
        </AppText>
        <IconBadge label={formatStatus(reminder.status)} />
      </View>
      <AppText variant="small" color={theme.colors.textSecondary}>
        {formatDateTime(reminder.scheduledAt, timeZone)}
      </AppText>
      <View style={styles.footer}>
        <AppText variant="small" color={theme.colors.textMuted}>
          {formatRepeatRule(reminder.repeatRule)}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.layout.radius.lg,
    padding: theme.spacing.md,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  footer: {
    marginTop: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

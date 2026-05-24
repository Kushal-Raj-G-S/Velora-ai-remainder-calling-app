import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { theme } from '../theme';
import { ActivityItem } from '../types/activity';
import { formatDateTime } from '../utils/format';

type Props = {
  item: ActivityItem;
};

export const TimelineItem = ({ item }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.dot} />
      <View style={styles.content}>
        <AppText variant="small" color={theme.colors.textMuted}>
          {formatDateTime(item.time)}
        </AppText>
        <AppText variant="h3" weight="semiBold">
          {item.title}
        </AppText>
        <AppText variant="small" color={theme.colors.textSecondary}>
          {item.detail}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.accent,
    marginTop: 6,
    marginRight: theme.spacing.md,
  },
  content: {
    flex: 1,
    gap: 6,
  },
});

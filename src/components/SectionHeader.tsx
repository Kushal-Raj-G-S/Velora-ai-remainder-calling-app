import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export const SectionHeader = ({ title, actionLabel, onActionPress }: Props) => {
  return (
    <View style={styles.container}>
      <AppText variant="h3" weight="semiBold">
        {title}
      </AppText>
      {actionLabel ? (
        <Pressable onPress={onActionPress}>
          <AppText variant="small" color={theme.colors.accent} weight="medium">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

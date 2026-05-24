import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  label: string;
  color?: string;
};

export const IconBadge = ({ label, color = theme.colors.accent }: Props) => {
  return (
    <View style={[styles.container, { borderColor: color }]}> 
      <AppText variant="tiny" weight="semiBold" color={color}>
        {label}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.layout.radius.pill,
    borderWidth: theme.layout.borderWidth.hairline,
    backgroundColor: theme.colors.surfaceSoft,
  },
});

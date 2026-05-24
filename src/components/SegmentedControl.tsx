import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  values: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
};

export const SegmentedControl = ({ values, selectedIndex, onChange }: Props) => {
  return (
    <View style={styles.container}>
      {values.map((value, index) => {
        const isActive = index === selectedIndex;
        return (
          <Pressable
            key={value}
            onPress={() => onChange(index)}
            style={[styles.item, isActive && styles.itemActive]}
          >
            <AppText
              variant="small"
              weight={isActive ? 'semiBold' : 'regular'}
              color={isActive ? theme.colors.textPrimary : theme.colors.textMuted}
            >
              {value}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: theme.layout.radius.pill,
    padding: 4,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
  },
  item: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.layout.radius.pill,
    alignItems: 'center',
  },
  itemActive: {
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.border,
  },
});

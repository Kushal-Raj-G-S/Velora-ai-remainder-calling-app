import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { theme } from '../theme';

type Props = {
  placeholder?: string;
  value?: string;
  onChangeText?: (value: string) => void;
};

export const SearchInput = ({ placeholder = 'Search reminders', value, onChangeText }: Props) => {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: theme.layout.radius.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  input: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.size.body,
    fontFamily: theme.typography.fontFamily.regular,
  },
});

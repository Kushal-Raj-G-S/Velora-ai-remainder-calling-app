import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  label: string;
  placeholder?: string;
  value?: string;
  onChangeText?: (value: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'number-pad' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  textContentType?:
    | 'none'
    | 'name'
    | 'username'
    | 'emailAddress'
    | 'password'
    | 'newPassword';
  autoCorrect?: boolean;
  editable?: boolean;
};

export const FormField = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  textContentType,
  autoCorrect,
  editable,
}: Props) => {
  return (
    <View style={styles.container}>
      <AppText variant="small" color={theme.colors.textMuted} weight="medium">
        {label}
      </AppText>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        textContentType={textContentType}
        autoCorrect={autoCorrect}
        editable={editable}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
    gap: 8,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.layout.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.size.body,
    fontFamily: theme.typography.fontFamily.regular,
  },
});

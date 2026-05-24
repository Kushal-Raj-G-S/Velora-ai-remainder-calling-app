import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

import { theme } from '../theme';

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'tiny';

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  weight?: keyof typeof theme.typography.fontFamily;
  align?: 'left' | 'center' | 'right';
};

export const AppText = ({
  variant = 'body',
  color = theme.colors.textPrimary,
  weight = 'regular',
  align = 'left',
  style,
  ...rest
}: Props) => {
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        {
          color,
          fontFamily: theme.typography.fontFamily[weight],
          fontSize: theme.typography.size[variant],
          lineHeight: theme.typography.lineHeight[variant],
          textAlign: align,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  base: {
    letterSpacing: theme.typography.letterSpacing.normal,
  },
});

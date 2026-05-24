import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from './AppText';
import { theme } from '../theme';

type Props = {
  preview: string;
};

export const VoicePreviewCard = ({ preview }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="small" color={theme.colors.textMuted}>
          Voice preview
        </AppText>
        <AppText variant="small" color={theme.colors.accent} weight="semiBold">
          Susan
        </AppText>
      </View>
      <AppText variant="body" weight="medium">
        {preview}
      </AppText>
      <View style={styles.wave}>
        <Svg width="100%" height="28" viewBox="0 0 240 28">
          <Path
            d="M0 14 Q15 6 30 14 T60 14 T90 14 T120 14 T150 14 T180 14 T210 14 T240 14"
            stroke={theme.colors.accent}
            strokeWidth="2"
            fill="none"
          />
        </Svg>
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
    marginTop: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  wave: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: theme.layout.radius.md,
    padding: theme.spacing.sm,
  },
});

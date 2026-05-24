import React from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  ViewProps,
} from 'react-native';

import { theme } from '../theme';
import { AmbientBackground } from './AmbientBackground';

type Props = ViewProps & {
  scroll?: boolean;
};

export const Screen = ({ children, scroll = false, style, ...rest }: Props) => {
  if (scroll) {
    return (
      <SafeAreaView style={styles.safe}>
        <AmbientBackground />
        <ScrollView
          contentContainerStyle={[styles.scroll, style]}
          showsVerticalScrollIndicator={false}
          {...rest}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AmbientBackground />
      <View style={[styles.container, style]} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? theme.spacing.lg : 0,
  },
  container: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  scroll: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
  },
});

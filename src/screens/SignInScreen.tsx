import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';

type Props = {
  onGoToSignUp: () => void;
};

const isValidEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

export const SignInScreen = ({ onGoToSignUp }: Props) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Enter your password.');
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setIsLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        setErrorMessage('Account not found. Please create an account first.');
      } else {
        setErrorMessage(error.message);
      }
      return;
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="h1" weight="bold">
          Welcome back
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Sign in to orchestrate your next reminder.
        </AppText>
      </View>

      <View style={styles.form}>
        <FormField
          label="Email"
          placeholder="you@company.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
        />
        <FormField
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="password"
        />
      </View>

      {errorMessage ? (
        <AppText variant="small" color={theme.colors.danger} align="center">
          {errorMessage}
        </AppText>
      ) : null}

      <PrimaryButton
        label={isLoading ? 'Signing in...' : 'Sign in'}
        onPress={handleSignIn}
        disabled={isLoading}
      />

      <Pressable onPress={onGoToSignUp} style={styles.link}>
        <AppText variant="small" color={theme.colors.textSecondary}>
          New to Susan?
        </AppText>
        <AppText variant="small" color={theme.colors.accent} weight="medium">
          Create an account
        </AppText>
      </Pressable>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginTop: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  form: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  link: {
    marginTop: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
});

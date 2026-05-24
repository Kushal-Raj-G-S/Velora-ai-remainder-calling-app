import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';
import { getDeviceTimeZone } from '../utils/format';

type Props = {
  onGoToSignIn: () => void;
};

const isValidEmail = (value: string) => /\S+@\S+\.\S+/.test(value);
const isValidUsername = (value: string) => /^[a-zA-Z0-9_]{3,20}$/.test(value);
const isStrongPassword = (value: string) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value);

const normalizeUsername = (value: string) => value.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20);

export const SignUpScreen = ({ onGoToSignIn }: Props) => {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    const fallbackUsername = trimmedEmail.split('@')[0] || '';
    const finalUsername = normalizeUsername(username || fallbackUsername);

    if (!fullName.trim()) {
      setErrorMessage('Enter your full name.');
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (!finalUsername || !isValidUsername(finalUsername)) {
      setErrorMessage('Username must be 3-20 characters and use letters, numbers, or _.');
      return;
    }

    if (!isStrongPassword(password)) {
      setErrorMessage('Password must be at least 8 characters with a number.');
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          username: finalUsername,
          full_name: fullName.trim(),
        },
      },
    });

    if (error) {
      setIsLoading(false);
      setErrorMessage(error.message);
      return;
    }

    if (data?.user && data.session) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName.trim(),
        username: finalUsername,
        timezone: getDeviceTimeZone(),
      });

      if (profileError) {
        setIsLoading(false);
        setErrorMessage(profileError.message);
        return;
      }
    } else if (data?.user) {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setIsLoading(false);
        setErrorMessage('Account created. Please sign in.');
        return;
      }

      if (signInData?.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: signInData.user.id,
          full_name: fullName.trim(),
          username: finalUsername,
          timezone: getDeviceTimeZone(),
        });

        if (profileError) {
          setIsLoading(false);
          setErrorMessage(profileError.message);
          return;
        }
      }
    }

    setIsLoading(false);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="h1" weight="bold">
          Create account
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Start delivering reminders with precision.
        </AppText>
      </View>

      <View style={styles.form}>
        <FormField
          label="Username"
          placeholder="susan_m"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          textContentType="username"
          autoCorrect={false}
        />
        <FormField
          label="Full name"
          placeholder="Susan Mills"
          value={fullName}
          onChangeText={setFullName}
          textContentType="name"
        />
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
          placeholder="Create a password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
        />
      </View>

      {errorMessage ? (
        <AppText variant="small" color={theme.colors.danger} align="center">
          {errorMessage}
        </AppText>
      ) : null}

      <PrimaryButton
        label={isLoading ? 'Creating account...' : 'Create account'}
        onPress={handleSignUp}
        disabled={isLoading}
      />

      <Pressable onPress={onGoToSignIn} style={styles.link}>
        <AppText variant="small" color={theme.colors.textSecondary}>
          Already have access?
        </AppText>
        <AppText variant="small" color={theme.colors.accent} weight="medium">
          Sign in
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
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  link: {
    marginTop: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
});

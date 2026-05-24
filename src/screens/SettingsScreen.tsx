import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';
import { getDeviceTimeZone } from '../utils/format';

export const SettingsScreen = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [timeZone, setTimeZone] = useState(getDeviceTimeZone());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const getDialCodeForTimeZone = (zone: string) => {
    const map: Record<string, string> = {
      'Asia/Kolkata': '+91',
      'Asia/Calcutta': '+91',
      'America/New_York': '+1',
      'America/Los_Angeles': '+1',
      'America/Chicago': '+1',
      'America/Denver': '+1',
      'Europe/London': '+44',
      'Europe/Paris': '+33',
      'Europe/Berlin': '+49',
      'Asia/Dubai': '+971',
      'Asia/Singapore': '+65',
      'Asia/Tokyo': '+81',
      'Asia/Shanghai': '+86',
      'Asia/Hong_Kong': '+852',
      'Australia/Sydney': '+61',
      'Pacific/Auckland': '+64',
    };

    return map[zone] ?? '';
  };

  const initials = useMemo(() => {
    const parts = fullName.trim().split(' ').filter(Boolean);
    if (!parts.length) {
      return 'SU';
    }
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }, [fullName]);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      const user = userData?.user;
      if (userError || !user || !isMounted) {
        if (userError && isMounted) {
          setErrorMessage('Unable to load your account.');
        }
        return;
      }

      if (user.email) {
        setEmail(user.email);
      }

      const fallbackUsername =
        (user.user_metadata?.username as string | undefined) ??
        (user.email ? user.email.split('@')[0] : '');
      const fallbackFullName =
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.fullName as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        '';
      const fallbackPhoneNumber =
        (user.user_metadata?.phone as string | undefined) ??
        (user.user_metadata?.phone_number as string | undefined) ??
        '';
      const fallbackTimeZone = getDeviceTimeZone();

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('username, full_name, timezone, phone')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError && isMounted) {
        setErrorMessage('Unable to load your profile.');
        setUsername(fallbackUsername);
        setFullName(fallbackFullName);
        setPhoneNumber(fallbackPhoneNumber);
        setTimeZone(fallbackTimeZone);
        return;
      }

      if (profile) {
        setUsername(profile.username ?? fallbackUsername);
        setFullName(profile.full_name ?? fallbackFullName);
        setPhoneNumber(profile.phone ?? fallbackPhoneNumber);
        setTimeZone(profile.timezone || fallbackTimeZone);
        return;
      }

      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        username: fallbackUsername,
        full_name: fallbackFullName,
        phone: fallbackPhoneNumber,
        timezone: fallbackTimeZone,
      });

      if (isMounted) {
        setUsername(fallbackUsername);
        setFullName(fallbackFullName);
        setPhoneNumber(fallbackPhoneNumber);
        setTimeZone(fallbackTimeZone);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!phoneNumber.trim()) {
      const dialCode = getDialCodeForTimeZone(timeZone);
      if (dialCode) {
        setPhoneNumber(dialCode);
      }
    }
  }, [timeZone, phoneNumber]);

  const handleSave = async () => {
    setErrorMessage(null);

    if (!username.trim()) {
      setErrorMessage('Username is required.');
      return;
    }

    if (!fullName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }

    setIsSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (!userId) {
      setIsSaving(false);
      setErrorMessage('Unable to load your account.');
      return;
    }

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      username: username.trim(),
      full_name: fullName.trim(),
      phone: phoneNumber.trim() || null,
      timezone: timeZone.trim() || getDeviceTimeZone(),
    });
    setIsSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        username: username.trim(),
        full_name: fullName.trim(),
        phone: phoneNumber.trim(),
      },
    });

    if (metadataError) {
      setErrorMessage(metadataError.message);
      return;
    }
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="h1" weight="bold">
          Settings
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Tune Susan to your workflow.
        </AppText>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <AppText variant="h3" weight="semiBold">
            {initials}
          </AppText>
        </View>
        <View style={styles.profileInfo}>
          <AppText variant="h3" weight="semiBold">
            {fullName || 'Your profile'}
          </AppText>
          <AppText variant="small" color={theme.colors.textSecondary}>
            {email || 'Email not loaded'}
          </AppText>
        </View>
      </View>

      <View style={styles.form}>
        <FormField
          label="Username"
          placeholder="susan_m"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <FormField
          label="Full name"
          placeholder="Susan Mills"
          value={fullName}
          onChangeText={setFullName}
        />
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          editable={false}
        />
        <FormField
          label="Phone number"
          placeholder="+1 415 555 0194"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />
        <FormField
          label="Timezone"
          placeholder="Asia/Kolkata"
          value={timeZone}
          onChangeText={setTimeZone}
          autoCapitalize="none"
        />
      </View>

      {errorMessage ? (
        <AppText variant="small" color={theme.colors.danger} align="center">
          {errorMessage}
        </AppText>
      ) : null}

      <PrimaryButton
        label={isSaving ? 'Saving...' : 'Save changes'}
        onPress={handleSave}
        disabled={isSaving}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  profileCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.layout.radius.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  form: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
});

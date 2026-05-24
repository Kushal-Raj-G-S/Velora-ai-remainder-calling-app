import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { AppText } from '../components/AppText';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { VoicePreviewCard } from '../components/VoicePreviewCard';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';
import { ReminderUrgency, RepeatRule } from '../types/reminder';
import { formatDateTime } from '../utils/format';

const repeatOptions: RepeatRule[] = ['none', 'daily', 'weekly', 'monthly'];
const urgencyOptions: ReminderUrgency[] = ['low', 'normal', 'high', 'critical'];

export const CreateReminderScreen = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [repeatIndex, setRepeatIndex] = useState(0);
  const [urgencyIndex, setUrgencyIndex] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const repeatRule = repeatOptions[repeatIndex] ?? 'none';
  const urgency = urgencyOptions[urgencyIndex] ?? 'normal';

  useEffect(() => {
    let isMounted = true;

    const loadPhoneNumber = async () => {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      const userId = userData?.user?.id;

      if (userError || !userId || !isMounted) {
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('phone')
        .eq('id', userId)
        .maybeSingle();

      if (data?.phone && isMounted) {
        setPhoneNumber(data.phone);
      }
    };

    loadPhoneNumber();

    return () => {
      isMounted = false;
    };
  }, []);

  const scheduledAt = useMemo(() => {
    if (!scheduledDate) {
      return null;
    }
    if (Number.isNaN(scheduledDate.getTime())) {
      return null;
    }
    return scheduledDate.toISOString();
  }, [scheduledDate]);

  const trimmedNotes = notes.trim();
  const previewText = scheduledAt
    ? `Susan will remind you on ${formatDateTime(scheduledAt)}: ${title || 'your task'}.` +
      (trimmedNotes ? ` Details: ${trimmedNotes}.` : '')
    : 'Set a date and time to preview the reminder.';

  const dateLabel = scheduledDate
    ? scheduledDate.toLocaleDateString('en-US', { dateStyle: 'medium' })
    : 'Select date';
  const timeLabel = scheduledDate
    ? scheduledDate.toLocaleTimeString('en-US', { timeStyle: 'short' })
    : 'Select time';

  const handleDateChange = (_event: any, selected?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (!selected) {
      return;
    }
    const base = scheduledDate ?? new Date();
    const next = new Date(base);
    next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    setScheduledDate(next);
  };

  const handleTimeChange = (_event: any, selected?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (!selected) {
      return;
    }
    const base = scheduledDate ?? new Date();
    const next = new Date(base);
    next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    setScheduledDate(next);
  };

  const handleCreate = async () => {
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Enter a reminder title.');
      return;
    }

    if (!scheduledAt) {
      setErrorMessage('Enter a valid date and time.');
      return;
    }

    if (!phoneNumber.trim()) {
      setErrorMessage('Add a phone number in Settings before scheduling.');
      return;
    }

    setIsLoading(true);
    const { data: userData, error: userError } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (userError || !userId) {
      setIsLoading(false);
      setErrorMessage('Unable to load your account. Please sign in again.');
      return;
    }

    const { error } = await supabase.from('reminders').insert({
      user_id: userId,
      title: title.trim(),
      notes: notes.trim() || null,
      scheduled_at: scheduledAt,
      repeat_rule: repeatRule,
      status: 'scheduled',
      urgency,
      phone: phoneNumber.trim(),
    });

    if (error) {
      setIsLoading(false);
      setErrorMessage(error.message);
      return;
    }

    setIsLoading(false);

    navigation.goBack();
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="h1" weight="bold">
          Create reminder
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Susan will call with the exact wording you set.
        </AppText>
      </View>

      <FormField
        label="Title"
        placeholder="Pay vendor invoice"
        value={title}
        onChangeText={setTitle}
      />
      <View style={styles.pickerBlock}>
        <AppText variant="small" color={theme.colors.textMuted} weight="medium">
          Date
        </AppText>
        <Pressable onPress={() => setShowDatePicker(true)} style={styles.pickerInput}>
          <AppText variant="body">{dateLabel}</AppText>
        </Pressable>
      </View>
      <View style={styles.pickerBlock}>
        <AppText variant="small" color={theme.colors.textMuted} weight="medium">
          Time
        </AppText>
        <Pressable onPress={() => setShowTimePicker(true)} style={styles.pickerInput}>
          <AppText variant="body">{timeLabel}</AppText>
        </Pressable>
      </View>
      <FormField
        label="Task details (optional)"
        placeholder="Add extra context"
        value={notes}
        onChangeText={setNotes}
      />

      <View style={styles.urgency}>
        <AppText variant="small" color={theme.colors.textMuted} weight="medium">
          Repeat
        </AppText>
        <SegmentedControl
          values={['One-time', 'Daily', 'Weekly', 'Monthly']}
          selectedIndex={repeatIndex}
          onChange={setRepeatIndex}
        />
      </View>

      <View style={styles.urgency}>
        <AppText variant="small" color={theme.colors.textMuted} weight="medium">
          Urgency
        </AppText>
        <SegmentedControl
          values={['Low', 'Normal', 'High', 'Critical']}
          selectedIndex={urgencyIndex}
          onChange={setUrgencyIndex}
        />
      </View>

      <VoicePreviewCard preview={previewText} />

      {errorMessage ? (
        <AppText variant="small" color={theme.colors.danger} align="center">
          {errorMessage}
        </AppText>
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label={isLoading ? 'Scheduling...' : 'Schedule reminder'}
          onPress={handleCreate}
          disabled={isLoading}
        />
      </View>

      {showDatePicker ? (
        <DateTimePicker
          value={scheduledDate ?? new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      ) : null}
      {showTimePicker ? (
        <DateTimePicker
          value={scheduledDate ?? new Date()}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  urgency: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  footer: {
    marginTop: theme.spacing.xl,
  },
  pickerBlock: {
    marginBottom: theme.spacing.md,
    gap: 8,
  },
  pickerInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.layout.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
  },
});

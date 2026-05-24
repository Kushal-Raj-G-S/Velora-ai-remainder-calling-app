import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { AppText } from '../components/AppText';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { TimelineItem } from '../components/TimelineItem';
import { VoicePreviewCard } from '../components/VoicePreviewCard';
import { supabase } from '../lib/supabase';
import { ReminderUrgency, RepeatRule, Reminder } from '../types/reminder';
import { ActivityItem } from '../types/activity';
import { formatDateTime } from '../utils/format';
import { theme } from '../theme';

const repeatOptions: RepeatRule[] = ['none', 'daily', 'weekly', 'monthly'];
const urgencyOptions: ReminderUrgency[] = ['low', 'normal', 'high', 'critical'];

export const ReminderDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const reminderId = (route.params as { reminderId: string } | undefined)?.reminderId;
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [events, setEvents] = useState<ActivityItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [repeatIndex, setRepeatIndex] = useState(0);
  const [urgencyIndex, setUrgencyIndex] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profilePhoneNumber, setProfilePhoneNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const repeatRule = repeatOptions[repeatIndex] ?? 'none';
  const urgency = urgencyOptions[urgencyIndex] ?? 'normal';

  const scheduledAt = useMemo(() => {
    if (!scheduledDate) {
      return null;
    }
    if (Number.isNaN(scheduledDate.getTime())) {
      return null;
    }
    return scheduledDate.toISOString();
  }, [scheduledDate]);

  useEffect(() => {
    let isMounted = true;

    const mapReminder = (row: any): Reminder => ({
      id: row.id,
      title: row.title,
      notes: row.notes,
      scheduledAt: row.scheduled_at,
      repeatRule: row.repeat_rule ?? 'none',
      status: row.status ?? 'scheduled',
      urgency: row.urgency ?? 'normal',
      phoneNumber: row.phone ?? null,
    });

    const mapEvent = (row: any): ActivityItem => ({
      id: row.id,
      title: row.event_type?.replace(/_/g, ' ') || 'Activity',
      time: row.created_at,
      detail: row.detail || row.payload?.detail || 'Update recorded.',
    });

    const fetchReminder = async () => {
      if (!reminderId) {
        return;
      }
      const { data } = await supabase
        .from('reminders')
        .select('*')
        .eq('id', reminderId)
        .maybeSingle();
      if (data && isMounted) {
        const mapped = mapReminder(data);
        setReminder(mapped);
        setTitle(mapped.title);
        setNotes(mapped.notes ?? '');
        const dateValue = new Date(mapped.scheduledAt);
        setScheduledDate(Number.isNaN(dateValue.getTime()) ? null : dateValue);
        setRepeatIndex(Math.max(0, repeatOptions.indexOf(mapped.repeatRule)));
        setUrgencyIndex(Math.max(0, urgencyOptions.indexOf(mapped.urgency ?? 'normal')));
        setPhoneNumber(mapped.phoneNumber ?? '');
      }
    };

    const fetchEvents = async () => {
      if (!reminderId) {
        return;
      }
      const { data } = await supabase
        .from('reminder_events')
        .select('*')
        .eq('reminder_id', reminderId)
        .order('created_at', { ascending: false });
      if (data && isMounted) {
        setEvents(data.map(mapEvent));
      }
    };

    const fetchProfilePhone = async () => {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      const userId = userData?.user?.id;

      if (userError || !userId) {
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('phone')
        .eq('id', userId)
        .maybeSingle();

      if (data?.phone && isMounted) {
        setProfilePhoneNumber(data.phone);
        if (!phoneNumber.trim()) {
          setPhoneNumber(data.phone);
        }
      }
    };

    fetchReminder();
    fetchEvents();
    fetchProfilePhone();

    const reminderChannel = supabase
      .channel(`reminder-${reminderId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminders', filter: `id=eq.${reminderId}` },
        () => fetchReminder()
      )
      .subscribe();

    const eventChannel = supabase
      .channel(`reminder-events-${reminderId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminder_events', filter: `reminder_id=eq.${reminderId}` },
        () => fetchEvents()
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(reminderChannel);
      supabase.removeChannel(eventChannel);
    };
  }, [reminderId]);

  const handleSave = async () => {
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Enter a reminder title.');
      return;
    }

    if (!scheduledAt) {
      setErrorMessage('Enter a valid date and time.');
      return;
    }

    const finalPhone = phoneNumber.trim() || profilePhoneNumber.trim();

    if (!finalPhone) {
      setErrorMessage('Add a phone number in Settings before scheduling.');
      return;
    }

    setIsSaving(true);
    const { error } = await supabase
      .from('reminders')
      .update({
        title: title.trim(),
        notes: notes.trim() || null,
        scheduled_at: scheduledAt,
        repeat_rule: repeatRule,
        urgency,
        phone: finalPhone,
      })
      .eq('id', reminderId);
    setIsSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setIsEditing(false);
  };

  const updateStatus = async (status: Reminder['status']) => {
    await supabase.from('reminders').update({ status }).eq('id', reminderId);
  };

  const handleDelete = () => {
    Alert.alert('Delete reminder?', 'This will remove the reminder permanently.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('reminders').delete().eq('id', reminderId);
          navigation.goBack();
        },
      },
    ]);
  };

  if (!reminder) {
    return (
      <Screen>
        <AppText variant="body">Loading reminder...</AppText>
      </Screen>
    );
  }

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

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="small" color={theme.colors.textMuted}>
          Reminder detail
        </AppText>
        <AppText variant="h1" weight="bold">
          {reminder.title}
        </AppText>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Scheduled
          </AppText>
          <AppText variant="body" weight="medium">
            {formatDateTime(reminder.scheduledAt)}
          </AppText>
        </View>
        <View style={styles.summaryRow}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Status
          </AppText>
          <AppText variant="body" weight="medium">
            {reminder.status.toUpperCase()}
          </AppText>
        </View>
        <View style={styles.summaryRow}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Urgency
          </AppText>
          <AppText variant="body" weight="medium">
            {(reminder.urgency ?? 'normal').toUpperCase()}
          </AppText>
        </View>
      </View>

      {isEditing ? (
        <View style={styles.editForm}>
          <FormField label="Title" value={title} onChangeText={setTitle} />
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
            value={notes}
            onChangeText={setNotes}
          />
          <View style={styles.repeatRow}>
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
        </View>
      ) : null}

      <VoicePreviewCard preview={previewText} />

      <View style={styles.timeline}>
        <AppText variant="h3" weight="semiBold">
          Timeline
        </AppText>
        {events.map((item) => (
          <TimelineItem key={item.id} item={item} />
        ))}
        {!events.length ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            No activity yet for this reminder.
          </AppText>
        ) : null}
      </View>

      {errorMessage ? (
        <AppText variant="small" color={theme.colors.danger} align="center">
          {errorMessage}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        {isEditing ? (
          <PrimaryButton
            label={isSaving ? 'Saving...' : 'Save changes'}
            onPress={handleSave}
            disabled={isSaving}
          />
        ) : (
          <PrimaryButton label="Edit reminder" onPress={() => setIsEditing(true)} />
        )}
        <PrimaryButton label="Mark completed" onPress={() => updateStatus('completed')} />
        <PrimaryButton label="Cancel reminder" onPress={() => updateStatus('canceled')} />
        <PrimaryButton label="Delete reminder" onPress={handleDelete} />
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
  summary: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.layout.radius.lg,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
    gap: theme.spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  editForm: {
    marginTop: theme.spacing.lg,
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
  repeatRow: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  timeline: {
    marginTop: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  actions: {
    marginTop: theme.spacing.xl,
    gap: theme.spacing.md,
  },
});

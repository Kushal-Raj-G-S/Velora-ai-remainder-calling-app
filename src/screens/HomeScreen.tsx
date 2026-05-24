import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { AppText } from '../components/AppText';
import { HeroWidget } from '../components/HeroWidget';
import { ReminderListItem } from '../components/ReminderListItem';
import { SectionHeader } from '../components/SectionHeader';
import { TimelineItem } from '../components/TimelineItem';
import { Fab } from '../components/Fab';
import { Screen } from '../components/Screen';
import { theme } from '../theme';
import { AppStackParamList } from '../navigation/AppStack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../lib/supabase';
import { Reminder } from '../types/reminder';
import { ActivityItem } from '../types/activity';
import { getDeviceTimeZone } from '../utils/format';

export const HomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [timeZone, setTimeZone] = useState(getDeviceTimeZone());
  const [userId, setUserId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const mapReminder = useCallback((row: any): Reminder => ({
    id: row.id,
    title: row.title,
    notes: row.notes,
    scheduledAt: row.scheduled_at,
    repeatRule: row.repeat_rule ?? 'none',
    status: row.status ?? 'scheduled',
    urgency: row.urgency ?? 'normal',
    phoneNumber: row.phone ?? null,
  }), []);

  const mapEvent = useCallback((row: any): ActivityItem => ({
    id: row.id,
    title: row.event_type?.replace(/_/g, ' ') || 'Activity',
    time: row.created_at,
    detail: row.detail || row.payload?.detail || 'Update recorded.',
  }), []);

  const loadTimeZone = useCallback(async () => {
    if (!userId) {
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('timezone')
      .eq('id', userId)
      .maybeSingle();
    if (data?.timezone) {
      setTimeZone(data.timezone);
    }
  }, [userId]);

  const fetchReminders = useCallback(async () => {
    if (!userId) {
      return;
    }
    const { data } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('scheduled_at', { ascending: true });
    if (data) {
      setReminders(data.map(mapReminder));
    }
  }, [mapReminder, userId]);

  const fetchActivity = useCallback(async () => {
    if (!userId) {
      return;
    }
    const { data } = await supabase
      .from('reminder_events')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) {
      setActivity(data.map(mapEvent));
    }
  }, [mapEvent, userId]);

  const refreshAll = useCallback(async () => {
    if (!userId) {
      return;
    }
    setIsRefreshing(true);
    await Promise.all([loadTimeZone(), fetchReminders(), fetchActivity()]);
    setIsRefreshing(false);
  }, [fetchActivity, fetchReminders, loadTimeZone, userId]);

  useEffect(() => {
    let isMounted = true;
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user?.id && isMounted) {
        setUserId(data.user.id);
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    refreshAll();

    const reminderChannel = supabase
      .channel('reminders-home')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminders', filter: `user_id=eq.${userId}` },
        () => fetchReminders()
      )
      .subscribe();

    const activityChannel = supabase
      .channel('activity-home')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminder_events', filter: `user_id=eq.${userId}` },
        () => fetchActivity()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(reminderChannel);
      supabase.removeChannel(activityChannel);
    };
  }, [fetchActivity, fetchReminders, refreshAll, userId]);

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  const completedCount = reminders.filter((item) => item.status === 'completed').length;
  const canceledCount = reminders.filter((item) => item.status === 'canceled').length;
  const nextReminder = reminders
    .filter((item) => item.status === 'scheduled' || item.status === 'pending')
    .map((item) => ({
      item,
      time: new Date(item.scheduledAt).getTime(),
    }))
    .filter((entry) => !Number.isNaN(entry.time))
    .sort((a, b) => a.time - b.time)[0]?.item;

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refreshAll} />}
    >
      <View style={styles.header}>
        <AppText variant="small" color={theme.colors.textMuted}>
          Today
        </AppText>
        <AppText variant="h1" weight="bold">
          Control center
        </AppText>
      </View>

      <HeroWidget reminder={nextReminder} timeZone={timeZone} />

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Completed
          </AppText>
          <AppText variant="h2" weight="bold">
            {completedCount}
          </AppText>
        </View>
        <View style={styles.statCard}>
          <AppText variant="small" color={theme.colors.textMuted}>
            Canceled
          </AppText>
          <AppText variant="h2" weight="bold" color={theme.colors.warning}>
            {canceledCount}
          </AppText>
        </View>
      </View>

      <SectionHeader title="Today" actionLabel="See all" />
      {reminders.slice(0, 2).map((item) => (
        <Pressable
          key={item.id}
          onPress={() => navigation.navigate('ReminderDetail', { reminderId: item.id })}
        >
          <ReminderListItem reminder={item} timeZone={timeZone} />
        </Pressable>
      ))}
      {!reminders.length ? (
        <AppText variant="small" color={theme.colors.textMuted}>
          No reminders yet. Create one to get started.
        </AppText>
      ) : null}

      <SectionHeader title="Recent activity" actionLabel="View" />
      <View style={styles.timeline}>
        {activity.slice(0, 3).map((item) => (
          <TimelineItem key={item.id} item={item} />
        ))}
        {!activity.length ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            Activity will appear here once reminders start running.
          </AppText>
        ) : null}
      </View>

      <View style={styles.fabWrap}>
        <Fab label="New reminder" onPress={() => navigation.navigate('CreateReminder')} />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
    gap: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.layout.radius.lg,
    padding: theme.spacing.md,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: theme.colors.borderSoft,
  },
  timeline: {
    marginBottom: theme.spacing.xl,
  },
  fabWrap: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxxl,
  },
});

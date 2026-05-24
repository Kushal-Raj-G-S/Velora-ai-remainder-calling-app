import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '../components/AppText';
import { ReminderListItem } from '../components/ReminderListItem';
import { Screen } from '../components/Screen';
import { SearchInput } from '../components/SearchInput';
import { SegmentedControl } from '../components/SegmentedControl';
import { theme } from '../theme';
import { AppStackParamList } from '../navigation/AppStack';
import { supabase } from '../lib/supabase';
import { Reminder, ReminderStatus } from '../types/reminder';
import { getDeviceTimeZone } from '../utils/format';

const filters: Array<'All' | 'Scheduled' | 'Pending' | 'Completed' | 'Canceled'> = [
  'All',
  'Scheduled',
  'Pending',
  'Completed',
  'Canceled',
];

export const RemindersScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [filterIndex, setFilterIndex] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [timeZone, setTimeZone] = useState(getDeviceTimeZone());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const mapReminder = useCallback((row: any): Reminder => {
    return {
      id: row.id,
      title: row.title,
      notes: row.notes,
      scheduledAt: row.scheduled_at,
      repeatRule: row.repeat_rule ?? 'none',
      status: row.status ?? 'scheduled',
    };
  }, []);

  const loadTimeZone = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('timezone').maybeSingle();
    if (data?.timezone) {
      setTimeZone(data.timezone);
    }
  }, []);

  const fetchReminders = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (!userId) {
      setReminders([]);
      return;
    }

    const { data } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('scheduled_at', { ascending: true });

    setReminders(data ? data.map(mapReminder) : []);
  }, [mapReminder]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchReminders();
    setIsRefreshing(false);
  }, [fetchReminders]);

  useEffect(() => {
    let isMounted = true;

    const hydrate = async () => {
      await loadTimeZone();
      if (isMounted) {
        await fetchReminders();
      }
    };

    hydrate();

    const channel = supabase
      .channel('reminders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminders' },
        () => fetchReminders()
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [fetchReminders, loadTimeZone]);

  const filteredReminders = useMemo(() => {
    const selectedFilter = filters[filterIndex];
    const normalizedSearch = searchText.trim().toLowerCase();

    return reminders.filter((item) => {
      const matchesFilter =
        selectedFilter === 'All' ||
        (item.status as ReminderStatus) === selectedFilter.toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.notes?.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [filterIndex, reminders, searchText]);

  return (
    <Screen style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <AppText variant="h1" weight="bold">
            Remainders
          </AppText>
          <AppText variant="body" color={theme.colors.textSecondary}>
            Curate every voice moment.
          </AppText>
        </View>

        <SearchInput value={searchText} onChangeText={setSearchText} />

        <View style={styles.filter}>
          <SegmentedControl
            values={filters}
            selectedIndex={filterIndex}
            onChange={setFilterIndex}
          />
        </View>

        <View style={styles.list}>
          {filteredReminders.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => navigation.navigate('ReminderDetail', { reminderId: item.id })}
            >
              <ReminderListItem reminder={item} timeZone={timeZone} />
            </Pressable>
          ))}
          {!filteredReminders.length ? (
            <AppText variant="small" color={theme.colors.textMuted}>
              No remainders match this filter.
            </AppText>
          ) : null}
        </View>
      </ScrollView>

      <Pressable
        style={styles.createButton}
        onPress={() => navigation.navigate('CreateReminder')}
      >
        <Ionicons name="add" size={26} color={theme.colors.textPrimary} />
      </Pressable>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
  },
  header: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  filter: {
    marginTop: theme.spacing.md,
  },
  list: {
    marginTop: theme.spacing.lg,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
  },
  createButton: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.xxxl,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
    borderWidth: theme.layout.borderWidth.hairline,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    ...theme.shadows.glow,
  },
});

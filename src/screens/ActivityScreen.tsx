import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { AppText } from '../components/AppText';
import { Screen } from '../components/Screen';
import { TimelineItem } from '../components/TimelineItem';
import { theme } from '../theme';
import { supabase } from '../lib/supabase';
import { ActivityItem } from '../types/activity';

export const ActivityScreen = () => {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const mapEvent = useCallback((row: any): ActivityItem => ({
    id: row.id,
    title: row.event_type?.replace(/_/g, ' ') || 'Activity',
    time: row.created_at,
    detail: row.detail || row.payload?.detail || 'Update recorded.',
  }), []);

  const fetchActivity = useCallback(async () => {
    if (!userId) {
      return;
    }
    const { data } = await supabase
      .from('reminder_events')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) {
      setActivity(data.map(mapEvent));
    }
  }, [mapEvent, userId]);

  const refreshAll = useCallback(async () => {
    if (!userId) {
      return;
    }
    setIsRefreshing(true);
    await fetchActivity();
    setIsRefreshing(false);
  }, [fetchActivity, userId]);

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

    fetchActivity();

    const channel = supabase
      .channel('activity')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reminder_events', filter: `user_id=eq.${userId}` },
        () => fetchActivity()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchActivity, userId]);

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refreshAll} />}
    >
      <View style={styles.header}>
        <AppText variant="h1" weight="bold">
          Activity
        </AppText>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Every call event in one timeline.
        </AppText>
      </View>

      <View style={styles.timeline}>
        {activity.map((item) => (
          <TimelineItem key={item.id} item={item} />
        ))}
        {!activity.length ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            No activity yet.
          </AppText>
        ) : null}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  timeline: {
    marginTop: theme.spacing.md,
  },
});

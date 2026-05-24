import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MainTabs } from './MainTabs';
import { CreateReminderScreen } from '../screens/CreateReminderScreen';
import { ReminderDetailScreen } from '../screens/ReminderDetailScreen';

export type AppStackParamList = {
  MainTabs: undefined;
  CreateReminder: undefined;
  ReminderDetail: { reminderId: string };
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="CreateReminder" component={CreateReminderScreen} />
      <Stack.Screen name="ReminderDetail" component={ReminderDetailScreen} />
    </Stack.Navigator>
  );
};

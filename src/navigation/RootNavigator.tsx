import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Session } from '@supabase/supabase-js';

import { OnboardingScreen } from '../screens/OnboardingScreen';
import { AuthStack } from './AuthStack';
import { AppStack } from './AppStack';
import { supabase } from '../lib/supabase';

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  App: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) {
          return;
        }
        setSession(data.session ?? null);
        if (data.session) {
          setHasOnboarded(true);
        }
        setIsBootstrapping(false);
      })
      .catch(() => {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setHasOnboarded(true);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (isBootstrapping) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!hasOnboarded && !session ? (
        <Stack.Screen name="Onboarding">
          {() => (
            <OnboardingScreen
              onDone={() => {
                setHasOnboarded(true);
              }}
            />
          )}
        </Stack.Screen>
      ) : session ? (
        <Stack.Screen name="App">
          {() => <AppStack />}
        </Stack.Screen>
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

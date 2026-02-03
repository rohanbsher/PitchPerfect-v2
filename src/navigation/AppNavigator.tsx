/**
 * AppNavigator - Main navigation structure
 *
 * Shows OnboardingScreen for first-time users, then MainTabs + Practice/RangeCheck.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator } from 'react-native';

import {
  HomeScreen,
  OnboardingScreen,
  PracticeScreen,
  ProgressScreen,
  SettingsScreen,
} from '../screens';
import {
  useSessionStore,
  selectHasHydrated,
  selectHasCompletedOnboarding,
} from '../stores';

// Stack param list
export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  Practice: {
    exerciseId?: string;
    warmupId?: string;
    category?: string;
  };
  RangeCheck: {
    isInitial?: boolean;
  };
};

// Tab param list
export type MainTabsParamList = {
  Home: undefined;
  Progress: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabsParamList>();

// Simple tab icon component
function TabIcon({
  name,
  focused,
}: {
  name: string;
  focused: boolean;
}) {
  const icons: Record<string, string> = {
    Home: '🎵',
    Progress: '📊',
    Settings: '⚙️',
  };

  return (
    <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>
      {icons[name] || '?'}
    </Text>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1F2937',
          borderTopColor: '#374151',
          height: 80,
          paddingBottom: 20,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#6B7280',
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// Placeholder for RangeCheck screen (to be implemented)
function RangeCheckScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#F9FAFB', fontSize: 24 }}>Range Check</Text>
      <Text style={{ color: '#9CA3AF', fontSize: 16, marginTop: 8 }}>Coming soon...</Text>
    </View>
  );
}

// Loading screen shown during store hydration
function LoadingScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#111827',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <ActivityIndicator size="large" color="#10B981" />
    </View>
  );
}

export function AppNavigator() {
  const hasHydrated = useSessionStore(selectHasHydrated);
  const hasCompletedOnboarding = useSessionStore(selectHasCompletedOnboarding);

  // Wait for AsyncStorage to load before deciding which screen to show
  // This prevents flash of onboarding for returning users
  if (!hasHydrated) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#111827' },
        }}
        initialRouteName={hasCompletedOnboarding ? 'MainTabs' : 'Onboarding'}
      >
        {!hasCompletedOnboarding && (
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{
              animationTypeForReplace: 'push',
            }}
          />
        )}
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="Practice"
          component={PracticeScreen}
          options={{
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="RangeCheck"
          component={RangeCheckScreen}
          options={{
            presentation: 'fullScreenModal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertiaProvider, useAlertia } from '../src/context/AlertiaContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { ROUTES } from '../src/constants/routes';

function RootNavigator() {
  const { isHydrated, settings } = useAlertia();
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!isHydrated) return;
    const onWelcome = segments[0] === 'welcome';
    const onLogin = segments[0] === 'login';
    const onRegister = segments[0] === 'register';
    if (!settings.hasSeenWelcome && !onWelcome && !onLogin && !onRegister) {
      router.replace(ROUTES.WELCOME);
    }
  }, [isHydrated, settings.hasSeenWelcome, segments, router]);

  if (!isHydrated) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="welcome"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="login"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="register"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="summary"
          options={{
            headerShown: true,
            title: 'Notification Summary',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="profile"
          options={{
            headerShown: true,
            title: 'Profile',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="record/[id]"
          options={{
            headerShown: true,
            title: 'Notification Details',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="record/form"
          options={{
            headerShown: true,
            title: 'Add Notification',
            presentation: 'modal',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </>
  );
}

function ThemedRoot() {
  const { settings } = useAlertia();
  return (
    <ThemeProvider preference={settings.theme} largeText={settings.largeText}>
      <RootNavigator />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AlertiaProvider>
        <ThemedRoot />
      </AlertiaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

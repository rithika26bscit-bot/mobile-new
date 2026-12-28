import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertiaProvider, useAlertia } from '../src/context/AlertiaContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

function RootNavigator() {
  const { isHydrated, timerExpiredFlag, clearTimerExpiredFlag } = useAlertia();
  const { colors, isDark } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (isHydrated && timerExpiredFlag) {
      clearTimerExpiredFlag();
      router.push({ pathname: '/sos-active', params: { source: 'timer' } });
    }
  }, [isHydrated, timerExpiredFlag, clearTimerExpiredFlag, router]);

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
          name="sos-active"
          options={{
            presentation: 'fullScreenModal',
            animation: 'fade',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="alert/[id]"
          options={{
            headerShown: true,
            title: 'Alert Details',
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
    <ThemeProvider preference={settings.theme}>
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

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface SosButtonProps {
  onPress: () => void;
  isAlertActive: boolean;
  countdownSeconds: number;
}

export function SosButton({ onPress, isAlertActive, countdownSeconds }: SosButtonProps) {
  const { colors, isDark } = useTheme();
  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const createLoop = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: isAlertActive ? 1400 : 2200,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

    const loop1 = createLoop(pulse1, 0);
    const loop2 = createLoop(pulse2, isAlertActive ? 700 : 1100);
    loop1.start();
    loop2.start();

    return () => {
      loop1.stop();
      loop2.stop();
    };
  }, [isAlertActive, pulse1, pulse2]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.93,
      useNativeDriver: true,
      speed: 25,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 8,
    }).start();
  };

  const ringColor = isAlertActive ? '#EF4444' : colors.primary;

  const ringStyle = (anim: Animated.Value) => ({
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.85, 1.42],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.4, 1],
      outputRange: [isDark ? 0.45 : 0.35, 0.18, 0],
    }),
  });

  return (
    <View style={styles.wrapper}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseRing,
          { backgroundColor: ringColor },
          ringStyle(pulse1),
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseRing,
          { backgroundColor: ringColor },
          ringStyle(pulse2),
        ]}
      />
      <View
        style={[
          styles.outerTrack,
          {
            backgroundColor: isDark
              ? 'rgba(239, 68, 68, 0.14)'
              : 'rgba(220, 38, 38, 0.1)',
            borderColor: isDark
              ? 'rgba(239, 68, 68, 0.3)'
              : 'rgba(220, 38, 38, 0.2)',
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            accessibilityRole="button"
            accessibilityLabel={isAlertActive ? 'Open active SOS alert' : 'Trigger SOS emergency alert'}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: pressed ? colors.primaryDark : colors.primary,
                shadowColor: colors.primary,
              },
            ]}
          >
            <Ionicons
              name={isAlertActive ? 'warning' : 'shield-checkmark'}
              size={30}
              color="#FFFFFF"
              style={styles.icon}
            />
            <Text style={styles.label}>{isAlertActive ? 'ACTIVE' : 'SOS'}</Text>
            <Text style={styles.sublabel}>
              {isAlertActive
                ? 'Tap to manage'
                : countdownSeconds === 0
                  ? 'Tap for instant alert'
                  : `Tap (${countdownSeconds}s countdown)`}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const BUTTON_SIZE = 166;
const OUTER_SIZE = 200;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 238,
    width: '100%',
    marginVertical: 6,
  },
  pulseRing: {
    position: 'absolute',
    width: OUTER_SIZE,
    height: OUTER_SIZE,
    borderRadius: OUTER_SIZE / 2,
  },
  outerTrack: {
    width: OUTER_SIZE,
    height: OUTER_SIZE,
    borderRadius: OUTER_SIZE / 2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },
  icon: {
    marginBottom: 4,
  },
  label: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 3,
  },
  sublabel: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
});

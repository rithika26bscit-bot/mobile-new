import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { GuideStep } from '../../types';

interface GuideTopicCardProps {
  step: GuideStep;
  completed: boolean;
  onToggleComplete: () => void;
}

export function GuideTopicCard({
  step,
  completed,
  onToggleComplete,
}: GuideTopicCardProps) {
  const { colors, scaleText } = useTheme();
  const [expanded, setExpanded] = useState(step.stepNumber === 1);

  const accentPalette = {
    blue: { bg: colors.primarySoft, fg: colors.primary },
    purple: { bg: colors.secondarySoft, fg: colors.secondary },
    indigo: { bg: colors.indigoSoft, fg: colors.indigo },
    teal: { bg: colors.infoSoft, fg: colors.info },
  };
  const tone = accentPalette[step.accent];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: completed ? colors.success : colors.border,
        },
      ]}
    >
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        style={styles.header}
      >
        <View style={[styles.stepPill, { backgroundColor: completed ? colors.successSoft : tone.bg }]}>
          {completed ? (
            <Ionicons name="checkmark" size={18} color={colors.success} />
          ) : (
            <Text style={[typography.heading, { color: tone.fg }]}>{step.stepNumber}</Text>
          )}
        </View>

        <View style={styles.headerText}>
          <Text style={[typography.heading, { color: colors.text, fontSize: scaleText(16) }]}>
            {step.title}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(13) }]}>
            {step.shortSummary}
          </Text>
        </View>

        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textMuted}
        />
      </Pressable>

      {expanded ? (
        <View style={[styles.body, { borderTopColor: colors.border }]}>
          <Text style={[typography.body, { color: colors.textSecondary, fontSize: scaleText(14) }]}>
            {step.plainExplanation}
          </Text>

          <View style={[styles.infoBox, { backgroundColor: colors.surfaceLavender }]}>
            <Text style={[typography.caption, { color: colors.secondary, fontWeight: '800' }]}>
              INFORMATION NEEDED TO PROCEED
            </Text>
            {step.whatYouNeed.map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Ionicons name="ellipse" size={6} color={colors.secondary} style={styles.dot} />
                <Text style={[typography.caption, { color: colors.text, flex: 1, fontSize: scaleText(13) }]}>
                  {line}
                </Text>
              </View>
            ))}
          </View>

          <View style={[styles.tipBox, { backgroundColor: colors.surfaceSky }]}>
            <Ionicons name="bulb-outline" size={16} color={colors.primary} />
            <Text style={[typography.caption, { color: colors.primaryDark, flex: 1, fontWeight: '600' }]}>
              Tip: {step.tip}
            </Text>
          </View>

          <Pressable
            onPress={onToggleComplete}
            style={[
              styles.doneBtn,
              {
                backgroundColor: completed ? colors.successSoft : colors.indigoSoft,
              },
            ]}
          >
            <Ionicons
              name={completed ? 'checkmark-circle' : 'checkmark-circle-outline'}
              size={18}
              color={completed ? colors.success : colors.indigo}
            />
            <Text
              style={[
                typography.caption,
                {
                  color: completed ? colors.success : colors.indigo,
                  fontWeight: '800',
                },
              ]}
            >
              {completed ? 'Step Understood — Done' : 'Mark Step as Understood'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  stepPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  body: {
    borderTopWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  infoBox: {
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  dot: {
    marginTop: 6,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    height: 42,
  },
});

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { ProgressBar } from '../../src/components/common/ProgressBar';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { GuideTopicCard } from '../../src/components/guide/GuideTopicCard';
import {
  FAQ_ITEMS,
  GLOSSARY_ITEMS,
  GUIDE_STEPS,
  PREP_CHECKLIST,
} from '../../src/constants/guideContent';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function GuideScreen() {
  const { colors, scaleText } = useTheme();
  const { guideProgress, toggleGuideTopic, togglePrepItem } = useAlertia();
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const totalItems = GUIDE_STEPS.length + PREP_CHECKLIST.length;
  const doneItems =
    guideProgress.completedTopicIds.length + guideProgress.completedPrepItemIds.length;
  const progressPercent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  return (
    <ScreenContainer>
      <Text style={[typography.display, { color: colors.text, fontSize: scaleText(28) }]}>
        Organizer Guide
      </Text>
      <Text style={[typography.body, { color: colors.textMuted, marginTop: 4, fontSize: scaleText(14) }]}>
        Plain-English steps to help you understand notification organizing and gather the right details.
      </Text>

      <AppCard tone="sky" style={styles.progressCard}>
        <View style={styles.progressTop}>
          <View style={styles.progressCopy}>
            <Text style={[typography.heading, { color: colors.primaryDark }]}>
              Your Guide Progress
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {doneItems} of {totalItems} steps &amp; prep items checked
            </Text>
          </View>
          <View style={[styles.percentBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.percentText}>{progressPercent}%</Text>
          </View>
        </View>
        <ProgressBar percent={progressPercent} color={colors.primary} height={9} />
      </AppCard>

      <SectionHeader title="Step-by-Step Guide" />
      {GUIDE_STEPS.map((step) => (
        <GuideTopicCard
          key={step.id}
          step={step}
          completed={guideProgress.completedTopicIds.includes(step.id)}
          onToggleComplete={() => toggleGuideTopic(step.id)}
        />
      ))}

      <SectionHeader title="Information Needed to Proceed" />
      <AppCard tone="lavender">
        <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.md }]}>
          Before adding a new rule, check these quick prep items so your setup stays clear:
        </Text>
        <View style={styles.prepStack}>
          {PREP_CHECKLIST.map((item) => {
            const done = guideProgress.completedPrepItemIds.includes(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => togglePrepItem(item.id)}
                style={[
                  styles.prepRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: done ? colors.success : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkBox,
                    {
                      backgroundColor: done ? colors.success : 'transparent',
                      borderColor: done ? colors.success : colors.secondary,
                    },
                  ]}
                >
                  {done ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                </View>
                <View style={styles.prepCopy}>
                  <Text
                    style={[
                      typography.bodyMedium,
                      {
                        color: done ? colors.textSecondary : colors.text,
                        textDecorationLine: done ? 'line-through' : 'none',
                        fontSize: scaleText(14),
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {item.whyNeeded}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </AppCard>

      <SectionHeader title="Simple Glossary" />
      <AppCard>
        {GLOSSARY_ITEMS.map((entry, idx) => (
          <View
            key={entry.id}
            style={[
              styles.glossaryRow,
              idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
            ]}
          >
            <Text style={[typography.bodyMedium, { color: colors.secondary, fontWeight: '800' }]}>
              {entry.term}
            </Text>
            <Text style={[typography.caption, { color: colors.text, marginTop: 2, fontSize: scaleText(13) }]}>
              {entry.meaning}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2, fontStyle: 'italic' }]}>
              Example: {entry.example}
            </Text>
          </View>
        ))}
      </AppCard>

      <SectionHeader title="Quick FAQs" />
      {FAQ_ITEMS.map((faq) => {
        const open = openFaqId === faq.id;
        return (
          <Pressable
            key={faq.id}
            onPress={() => setOpenFaqId(open ? null : faq.id)}
            style={[
              styles.faqCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.faqHeader}>
              <Text style={[typography.bodyMedium, { color: colors.text, flex: 1, fontWeight: '700' }]}>
                {faq.question}
              </Text>
              <Ionicons
                name={open ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.primary}
              />
            </View>
            {open ? (
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm, fontSize: scaleText(13) }]}>
                {faq.answer}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progressCard: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progressCopy: {
    flex: 1,
    gap: 2,
  },
  percentBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  percentText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  prepStack: {
    gap: spacing.sm,
  },
  prepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  prepCopy: {
    flex: 1,
    gap: 2,
  },
  glossaryRow: {
    paddingBottom: spacing.md,
  },
  faqCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.sm + 2,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});

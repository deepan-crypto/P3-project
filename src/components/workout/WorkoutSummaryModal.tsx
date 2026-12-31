import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Flame, Trophy } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  colors,
  fontFamilies,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { WeightUnit, WorkoutSummary } from '@/types/workout';
import {
  formatDurationMinutes,
  formatVolumeNumber,
  formatWeight,
} from '@/utils/units';

export interface WorkoutSummaryModalProps {
  summary: WorkoutSummary | null;
  unit: WeightUnit;
  onClose: () => void;
}

export function WorkoutSummaryModal({
  summary,
  unit,
  onClose,
}: WorkoutSummaryModalProps) {
  if (!summary) return null;

  const { session, completedSets, prs } = summary;

  return (
    <Modal
      visible={Boolean(summary)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.heroIcon}>
            {prs.length > 0 ? (
              <Trophy size={30} color={colors.accent} />
            ) : (
              <CheckCircle2 size={30} color={colors.accent} />
            )}
          </View>

          <Text style={styles.kicker}>WORKOUT COMPLETE</Text>
          <Text style={styles.title}>{session.routineName}</Text>

          <View style={styles.statsGrid}>
            <Card elevated style={styles.statBox}>
              <Text style={styles.statValue}>
                {formatDurationMinutes(session.durationSeconds)}
              </Text>
              <Text style={styles.statLabel}>DURATION</Text>
            </Card>
            <Card elevated style={styles.statBox}>
              <Text style={styles.statValue}>
                {formatVolumeNumber(session.totalVolumeKg, unit)}
              </Text>
              <Text style={styles.statLabel}>VOLUME ({unit.toUpperCase()})</Text>
            </Card>
            <Card elevated style={styles.statBox}>
              <Text style={styles.statValue}>{completedSets}</Text>
              <Text style={styles.statLabel}>SETS</Text>
            </Card>
          </View>

          {prs.length > 0 ? (
            <View style={styles.prSection}>
              <View style={styles.prHeader}>
                <Flame size={15} color={colors.alert} fill={colors.alert} />
                <Text style={styles.prHeaderText}>
                  {prs.length === 1
                    ? '1 NEW PERSONAL RECORD'
                    : `${prs.length} NEW PERSONAL RECORDS`}
                </Text>
              </View>
              <ScrollView
                style={styles.prList}
                contentContainerStyle={styles.prListContent}
              >
                {prs.map((pr) => (
                  <View key={pr.exerciseId} style={styles.prRow}>
                    <View style={styles.prRowLeft}>
                      <Text style={styles.prExercise}>{pr.exerciseName}</Text>
                      <Text style={styles.prMeta}>
                        {pr.kind === 'weight' ? 'Heaviest Weight' : 'Est. 1RM PR'}
                      </Text>
                    </View>
                    <View style={styles.prPill}>
                      <Text style={styles.prPillText}>
                        {formatWeight(pr.weightKg, unit)} × {pr.reps}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : (
            <View style={styles.noPrNote}>
              <Text style={styles.noPrText}>
                Session logged to your history and weekly volume.
              </Text>
            </View>
          )}

          <Button title="Done" onPress={onClose} fullWidth />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderHighlight,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.accent,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 24,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
    width: '100%',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    gap: 4,
  },
  statValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 18,
    color: colors.textPrimary,
    ...tabularNums,
  },
  statLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.textMuted,
  },
  prSection: {
    width: '100%',
    backgroundColor: colors.alertMuted,
    borderWidth: 1,
    borderColor: colors.alertBorder,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  prHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prHeaderText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 12,
    letterSpacing: 0.7,
    color: colors.alert,
  },
  prList: {
    maxHeight: 150,
  },
  prListContent: {
    gap: 6,
  },
  prRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  prRowLeft: {
    flex: 1,
  },
  prExercise: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  prMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
  prPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.alertBorder,
  },
  prPillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textPrimary,
    ...tabularNums,
  },
  noPrNote: {
    paddingVertical: spacing.xs,
  },
  noPrText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
});

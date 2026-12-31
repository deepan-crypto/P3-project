import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Calendar, Clock, Dumbbell, Flame } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { WorkoutSession } from '@/types/workout';
import {
  countCompletedSets,
  formatDurationMinutes,
  formatSessionFullDate,
  formatVolume,
  formatWeight,
} from '@/utils/units';

export interface SessionDetailSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  session: WorkoutSession | null;
}

export function SessionDetailSheet({
  sheetRef,
  session,
}: SessionDetailSheetProps) {
  const exercises = useWorkoutStore((s) => s.exercises);
  const unit = useWorkoutStore((s) => s.unit);

  const snapPoints = useMemo(() => ['65%', '88%'], []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.76}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      {session ? (
        <BottomSheetScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.kicker}>COMPLETED SESSION</Text>
            <Text style={styles.title}>{session.routineName}</Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Calendar size={14} color={colors.textMuted} />
                <Text style={styles.metaText}>
                  {formatSessionFullDate(session.startedAt)}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Clock size={14} color={colors.textMuted} />
                <Text style={styles.metaText}>
                  {formatDurationMinutes(session.durationSeconds)}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Dumbbell size={14} color={colors.textMuted} />
                <Text style={styles.metaText}>
                  {formatVolume(session.totalVolumeKg, unit)} ·{' '}
                  {countCompletedSets(session.exercises)} sets
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.exerciseList}>
            {session.exercises.map((item) => {
              const ex = exercises.find((e) => e.id === item.exerciseId);
              let workingIndex = 0;

              return (
                <Card key={item.exerciseId} elevated style={styles.exCard}>
                  <Text style={styles.exName}>{ex?.name ?? 'Exercise'}</Text>
                  <View style={styles.setsWrap}>
                    {item.sets.map((s) => {
                      if (!s.isWarmup) workingIndex += 1;
                      return (
                        <View key={s.id} style={styles.setRow}>
                          <Text style={styles.setIdx}>
                            {s.isWarmup ? 'W' : workingIndex}
                          </Text>
                          <Text style={styles.setDetail}>
                            {s.weightKg > 0
                              ? `${formatWeight(s.weightKg, unit)} × ${s.reps} reps`
                              : `Bodyweight × ${s.reps} reps`}
                          </Text>
                          {s.isPR ? (
                            <View style={styles.prPill}>
                              <Flame
                                size={10}
                                color={colors.textPrimary}
                                fill={colors.textPrimary}
                              />
                              <Text style={styles.prPillText}>PR</Text>
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                </Card>
              );
            })}
          </View>
        </BottomSheetScrollView>
      ) : null}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    backgroundColor: colors.borderHighlight,
    width: 40,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: {
    gap: 6,
  },
  kicker: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  exerciseList: {
    gap: spacing.sm,
  },
  exCard: {
    gap: spacing.xs,
  },
  exName: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  setsWrap: {
    gap: 6,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
  },
  setIdx: {
    width: 24,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    ...tabularNums,
  },
  setDetail: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
    ...tabularNums,
  },
  prPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.alert,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  prPillText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 10,
    color: colors.textPrimary,
  },
});

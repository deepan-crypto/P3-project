import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BarChart, barDataItem } from 'react-native-gifted-charts';
import { useReducedMotion } from 'react-native-reanimated';
import { ChevronRight, Settings2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PressableScale } from '@/components/ui/PressableScale';
import { ExerciseProgressionChart } from '@/components/workout/ExerciseProgressionChart';
import { SessionDetailSheet } from '@/components/workout/SessionDetailSheet';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { RestDurationOption, WorkoutSession } from '@/types/workout';
import { hapticSelection } from '@/utils/haptics';
import {
  countCompletedSets,
  formatDurationMinutes,
  formatSessionDate,
  formatVolume,
  getCurrentWeekDays,
  kgToDisplay,
  toLocalDateKey,
} from '@/utils/units';

const REST_OPTIONS: RestDurationOption[] = [60, 90, 120];

export default function ProgressScreen() {
  const reducedMotion = useReducedMotion();

  const sessions = useWorkoutStore((s) => s.sessions);
  const exercises = useWorkoutStore((s) => s.exercises);
  const unit = useWorkoutStore((s) => s.unit);
  const defaultRestSeconds = useWorkoutStore((s) => s.defaultRestSeconds);
  const setUnit = useWorkoutStore((s) => s.setUnit);
  const toggleUnit = useWorkoutStore((s) => s.toggleUnit);
  const setDefaultRestSeconds = useWorkoutStore(
    (s) => s.setDefaultRestSeconds
  );

  const [chartWidth, setChartWidth] = useState(
    Math.max(240, Dimensions.get('window').width - 84)
  );
  const [selectedSession, setSelectedSession] = useState<WorkoutSession | null>(
    null
  );
  const [chartMode, setChartMode] = useState<'1rm' | 'weight'>('1rm');

  const trackedExercises = useMemo(() => {
    const loggedIds = new Set<string>();
    for (const s of sessions) {
      for (const ex of s.exercises) {
        if (ex.sets.some((set) => set.completed && set.weightKg > 0)) {
          loggedIds.add(ex.exerciseId);
        }
      }
    }
    const list = exercises.filter((e) => loggedIds.has(e.id));
    return list.length > 0 ? list : exercises.slice(0, 4);
  }, [sessions, exercises]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    () => trackedExercises[0]?.id ?? 'ex-bench-press'
  );

  const activeExercise = useMemo(
    () =>
      trackedExercises.find((e) => e.id === selectedExerciseId) ??
      trackedExercises[0],
    [trackedExercises, selectedExerciseId]
  );

  const weeklyBarData = useMemo(() => {
    const weekDays = getCurrentWeekDays();
    const volumeByDay = new Map<string, number>();

    for (const s of sessions) {
      const key = toLocalDateKey(s.startedAt);
      volumeByDay.set(key, (volumeByDay.get(key) ?? 0) + s.totalVolumeKg);
    }

    const dayValuesKg = weekDays.map((d) => volumeByDay.get(d.key) ?? 0);
    const maxDayKg = Math.max(...dayValuesKg, 0);
    const totalWeekKg = dayValuesKg.reduce((sum, v) => sum + v, 0);

    const bars: barDataItem[] = weekDays.map((d, idx) => {
      const valKg = dayValuesKg[idx];
      const displayVol =
        unit === 'kg'
          ? Math.round(valKg)
          : Math.round(kgToDisplay(valKg, 'lb'));
      const isHighlight =
        valKg > 0 && (d.isToday || (maxDayKg > 0 && valKg === maxDayKg));

      return {
        value: displayVol,
        label: d.shortLabel,
        frontColor: isHighlight ? colors.accent : colors.chartBarMuted,
      };
    });

    return {
      bars,
      totalWeekKg,
      maxValue: Math.max(
        100,
        Math.ceil(
          (unit === 'kg' ? maxDayKg : kgToDisplay(maxDayKg, 'lb')) * 1.2
        )
      ),
    };
  }, [sessions, unit]);

  const handleOpenSession = (session: WorkoutSession) => {
    hapticSelection();
    setSelectedSession(session);
  };

  const barPlotWidth = Math.max(200, chartWidth);
  const barWidth = Math.max(16, Math.min(28, Math.floor(barPlotWidth / 12)));
  const barSpacing = Math.max(
    8,
    Math.floor((barPlotWidth - barWidth * 7) / 8)
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Progress</Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Toggle weight unit from ${unit}`}
            onPress={toggleUnit}
            haptic="selection"
            style={styles.unitPill}
          >
            <Text
              style={[
                styles.unitOption,
                unit === 'kg' && styles.unitOptionActive,
              ]}
            >
              kg
            </Text>
            <Text style={styles.unitSlash}>/</Text>
            <Text
              style={[
                styles.unitOption,
                unit === 'lb' && styles.unitOptionActive,
              ]}
            >
              lb
            </Text>
          </PressableScale>
        </View>

        <Card style={styles.chartCard}>
          <View
            style={styles.chartInner}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              if (w > 160) setChartWidth(w - 8);
            }}
          >
            <Text style={styles.cardTitle}>Weekly Volume</Text>
            <BarChart
              data={weeklyBarData.bars}
              width={barPlotWidth}
              height={138}
              barWidth={barWidth}
              spacing={barSpacing}
              initialSpacing={barSpacing}
              endSpacing={barSpacing}
              yAxisLabelWidth={0}
              barBorderTopLeftRadius={6}
              barBorderTopRightRadius={6}
              noOfSections={3}
              maxValue={weeklyBarData.maxValue}
              hideYAxisText
              yAxisThickness={0}
              xAxisThickness={1}
              xAxisColor={colors.border}
              rulesColor={colors.border}
              rulesType="solid"
              disableScroll
              xAxisLabelTextStyle={styles.barLabel}
              isAnimated={!reducedMotion}
              animationDuration={320}
            />
            <Text style={styles.volumeSummary}>
              {formatVolume(weeklyBarData.totalWeekKg, unit)} total volume this
              week
            </Text>
          </View>
        </Card>

        <Card style={styles.chartCard}>
          <View style={styles.progHeader}>
            <Text style={styles.cardTitle}>
              {activeExercise?.name ?? 'Exercise'}{' '}
              {chartMode === '1rm' ? '1RM' : 'Top Weight'}
            </Text>
            <View style={styles.modeToggle}>
              <Pressable
                onPress={() => {
                  hapticSelection();
                  setChartMode('1rm');
                }}
                style={[
                  styles.modeBtn,
                  chartMode === '1rm' && styles.modeBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    chartMode === '1rm' && styles.modeTextActive,
                  ]}
                >
                  1RM
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  hapticSelection();
                  setChartMode('weight');
                }}
                style={[
                  styles.modeBtn,
                  chartMode === 'weight' && styles.modeBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    chartMode === 'weight' && styles.modeTextActive,
                  ]}
                >
                  Weight
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.exercisePickerRow}
          >
            {trackedExercises.map((ex) => (
              <Chip
                key={ex.id}
                label={ex.name}
                selected={activeExercise?.id === ex.id}
                onPress={() => setSelectedExerciseId(ex.id)}
              />
            ))}
          </ScrollView>

          {activeExercise ? (
            <ExerciseProgressionChart
              exerciseId={activeExercise.id}
              sessions={sessions}
              unit={unit}
              mode={chartMode}
              height={145}
              widthOffset={92}
            />
          ) : null}
        </Card>

        <Card style={styles.settingsCard}>
          <View style={styles.settingsHeader}>
            <Settings2 size={16} color={colors.accent} />
            <Text style={styles.sectionLabel}>PREFERENCES</Text>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Weight Unit</Text>
              <Text style={styles.settingDesc}>
                Stored in kg, converted cleanly across all screens
              </Text>
            </View>
            <View style={styles.segmented}>
              {(['kg', 'lb'] as const).map((u) => {
                const active = unit === u;
                const barPlotWidth = Math.max(200, chartWidth);
  const barWidth = Math.max(16, Math.min(28, Math.floor(barPlotWidth / 12)));
  const barSpacing = Math.max(
    8,
    Math.floor((barPlotWidth - barWidth * 7) / 8)
  );

  return (
                  <Pressable
                    key={u}
                    onPress={() => {
                      hapticSelection();
                      setUnit(u);
                    }}
                    style={[
                      styles.segmentBtn,
                      active && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        active && styles.segmentTextActive,
                      ]}
                    >
                      {u.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Default Rest Timer</Text>
              <Text style={styles.settingDesc}>
                Auto-starts after checking off a set
              </Text>
            </View>
            <View style={styles.segmented}>
              {REST_OPTIONS.map((sec) => {
                const active = defaultRestSeconds === sec;
                const barPlotWidth = Math.max(200, chartWidth);
  const barWidth = Math.max(16, Math.min(28, Math.floor(barPlotWidth / 12)));
  const barSpacing = Math.max(
    8,
    Math.floor((barPlotWidth - barWidth * 7) / 8)
  );

  return (
                  <Pressable
                    key={sec}
                    onPress={() => {
                      hapticSelection();
                      setDefaultRestSeconds(sec);
                    }}
                    style={[
                      styles.segmentBtn,
                      active && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        active && styles.segmentTextActive,
                      ]}
                    >
                      {sec}s
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        <View style={styles.historySection}>
          <Text style={styles.sectionLabel}>WORKOUT HISTORY</Text>
          {sessions.length === 0 ? (
            <Card style={styles.emptyHistory}>
              <Text style={styles.emptyHistoryText}>
                No workouts logged yet.
              </Text>
            </Card>
          ) : (
            <View style={styles.historyList}>
              {sessions.map((session) => (
                <Card
                  key={session.id}
                  onPress={() => handleOpenSession(session)}
                  style={styles.historyCard}
                >
                  <View style={styles.historyRow}>
                    <View style={styles.historyLeft}>
                      <Text style={styles.historyTitle}>
                        {formatSessionDate(session.startedAt)} ·{' '}
                        {session.routineName}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {formatDurationMinutes(session.durationSeconds)} ·{' '}
                        {countCompletedSets(session.exercises)} sets ·{' '}
                        {formatVolume(session.totalVolumeKg, unit)}
                      </Text>
                    </View>
                    <ChevronRight size={17} color={colors.textMuted} />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <SessionDetailSheet
        visible={Boolean(selectedSession)}
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: layout.cardGap,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  unitPill: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  unitOption: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textMuted,
  },
  unitOptionActive: {
    color: colors.accent,
  },
  unitSlash: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.borderHighlight,
  },
  chartCard: {
    gap: spacing.sm,
  },
  chartInner: {
    width: '100%',
    gap: spacing.xs,
    overflow: 'hidden',
  },
  cardTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.textPrimary,
    flex: 1,
  },
  barLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textMuted,
  },
  volumeSummary: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    ...tabularNums,
  },
  progHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 2,
  },
  modeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  modeBtnActive: {
    backgroundColor: colors.accent,
  },
  modeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textMuted,
  },
  modeTextActive: {
    color: colors.onAccent,
  },
  exercisePickerRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  settingsCard: {
    gap: spacing.sm,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  settingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: 4,
  },
  settingInfo: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 160,
    gap: 2,
  },
  settingTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  settingDesc: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    minWidth: 46,
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  segmentTextActive: {
    color: colors.onAccent,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  historySection: {
    gap: spacing.xs,
    marginTop: 2,
  },
  historyList: {
    gap: spacing.xs,
  },
  historyCard: {
    paddingVertical: 14,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  historyLeft: {
    flex: 1,
    gap: 3,
  },
  historyTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.textPrimary,
    ...tabularNums,
  },
  historyMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  emptyHistoryText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
});

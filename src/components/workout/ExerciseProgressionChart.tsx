import React, { useMemo, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { LineChart, lineDataItem } from 'react-native-gifted-charts';

import { colors, fontFamilies, radius, spacing, tabularNums } from '@/theme/tokens';
import { WeightUnit, WorkoutSession } from '@/types/workout';
import {
  estimate1RMKg,
  formatSessionDate,
  kgToDisplay,
} from '@/utils/units';

export interface ExerciseProgressionChartProps {
  exerciseId: string;
  sessions: WorkoutSession[];
  unit: WeightUnit;
  mode?: '1rm' | 'weight';
  height?: number;
  widthOffset?: number;
}

interface ProgressionPoint {
  value: number;
  label: string;
  dateLabel: string;
}

function downsample<T>(items: T[], maxPoints = 8): T[] {
  if (items.length <= maxPoints) return items;
  const result: T[] = [];
  const step = (items.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i += 1) {
    result.push(items[Math.round(i * step)]);
  }
  return result;
}

export function ExerciseProgressionChart({
  exerciseId,
  sessions,
  unit,
  mode = '1rm',
  height = 148,
  widthOffset = 88,
}: ExerciseProgressionChartProps) {
  const reducedMotion = useReducedMotion();
  const [chartWidth, setChartWidth] = useState(
    Math.max(220, Dimensions.get('window').width - widthOffset)
  );

  const points = useMemo<ProgressionPoint[]>(() => {
    // Sessions are stored newest-first; reverse for chronological chart.
    const chronological = [...sessions].reverse();
    const raw: ProgressionPoint[] = [];

    for (const session of chronological) {
      const match = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (!match) continue;

      let bestKg = 0;
      for (const s of match.sets) {
        if (!s.completed || s.isWarmup || s.weightKg <= 0) continue;
        const metricKg =
          mode === '1rm' ? estimate1RMKg(s.weightKg, s.reps) : s.weightKg;
        if (metricKg > bestKg) {
          bestKg = metricKg;
        }
      }

      if (bestKg > 0) {
        const displayVal = kgToDisplay(bestKg, unit);
        const dateLabel = formatSessionDate(session.startedAt);
        raw.push({
          value: displayVal,
          label: dateLabel,
          dateLabel,
        });
      }
    }

    return downsample(raw, 8);
  }, [exerciseId, sessions, unit, mode]);

  if (points.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>
          Complete a set with weight to chart your progression here.
        </Text>
      </View>
    );
  }

  const latest = points[points.length - 1];
  const minVal = Math.min(...points.map((p) => p.value));
  const maxVal = Math.max(...points.map((p) => p.value));
  const yMin = Math.max(0, Math.floor(minVal * 0.85));
  const yMax = Math.max(yMin + 10, Math.ceil(maxVal * 1.15));

  const chartData: (lineDataItem & { dateLabel?: string; rawValue?: number })[] =
    points.map((p, idx) => ({
      value: p.value,
      rawValue: p.value,
      label: idx === 0 || idx === points.length - 1 ? p.label : '',
      dateLabel: p.dateLabel,
      dataPointRadius: idx === points.length - 1 ? 5 : 3.5,
    }));

  const yAxisWidth = 48;
  const plotWidth = Math.max(170, chartWidth - yAxisWidth);
  const spacingStep =
    points.length > 1
      ? Math.max(24, Math.floor((plotWidth - 46) / (points.length - 1)))
      : 60;

  return (
    <View
      style={styles.wrap}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 140) setChartWidth(w - 8);
      }}
    >
      <View style={styles.topBadgeRow}>
        <View style={styles.latestBadge}>
          <Text style={styles.latestText}>
            {Math.round(latest.value)} {unit} · {latest.dateLabel}
          </Text>
        </View>
      </View>

      <LineChart
        data={chartData}
        width={plotWidth}
        height={height}
        curved
        areaChart
        isAnimated={!reducedMotion}
        animationDuration={350}
        thickness={2.5}
        color={colors.accent}
        startFillColor={colors.accent}
        endFillColor={colors.surface}
        startOpacity={0.24}
        endOpacity={0.01}
        dataPointsColor={colors.accent}
        noOfSections={3}
        yAxisOffset={yMin}
        maxValue={yMax - yMin}
        initialSpacing={18}
        endSpacing={24}
        spacing={spacingStep}
        disableScroll
        rulesColor={colors.border}
        rulesType="solid"
        yAxisColor={colors.transparent}
        xAxisColor={colors.border}
        yAxisTextStyle={styles.axisText}
        xAxisLabelTextStyle={styles.axisText}
        yAxisLabelSuffix={` ${unit}`}
        yAxisLabelWidth={yAxisWidth}
        pointerConfig={{
          pointerStripColor: colors.borderHighlight,
          pointerStripWidth: 1.5,
          pointerColor: colors.accent,
          radius: 5,
          pointerLabelWidth: 124,
          pointerLabelHeight: 38,
          shiftPointerLabelX: -20,
          activatePointersOnLongPress: false,
          autoAdjustPointerLabelPosition: true,
          pointerLabelComponent: (
            items: { value?: number; rawValue?: number; dateLabel?: string }[]
          ) => {
            const first = items?.[0];
            if (!first) return null;
            const shown = first.rawValue ?? first.value ?? 0;
            return (
              <View style={styles.tooltip}>
                <Text style={styles.tooltipText}>
                  {Math.round(shown)} {unit} · {first.dateLabel ?? ''}
                </Text>
              </View>
            );
          },
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    gap: spacing.xs,
    overflow: 'hidden',
  },
  topBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  latestBadge: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  latestText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textPrimary,
    ...tabularNums,
  },
  axisText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textMuted,
    ...tabularNums,
  },
  tooltip: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textPrimary,
    ...tabularNums,
  },
  emptyBox: {
    minHeight: 110,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  emptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
});

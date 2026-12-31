import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { ChevronRight, Search, Trophy, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ExerciseProgressionChart } from '@/components/workout/ExerciseProgressionChart';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { Equipment, Exercise, MuscleGroup } from '@/types/workout';
import { formatWeight } from '@/utils/units';

const MUSCLE_FILTERS: ('All' | MuscleGroup)[] = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
];

const EQUIPMENT_FILTERS: ('All' | Equipment)[] = [
  'All',
  'Barbell',
  'Dumbbell',
  'Machine',
  'Cable',
  'Bodyweight',
];

export default function ExercisesScreen() {
  const detailRef = useRef<BottomSheetModal>(null);

  const exercises = useWorkoutStore((s) => s.exercises);
  const sessions = useWorkoutStore((s) => s.sessions);
  const unit = useWorkoutStore((s) => s.unit);

  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | Equipment>(
    'All'
  );
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  );

  const snapPoints = useMemo(() => ['72%', '92%'], []);

  const bestWeightByExercise = useMemo(() => {
    const map = new Map<string, number>();
    for (const session of sessions) {
      for (const ex of session.exercises) {
        for (const s of ex.sets) {
          if (!s.completed || s.isWarmup || s.weightKg <= 0) continue;
          const prev = map.get(ex.exerciseId) ?? 0;
          if (s.weightKg > prev) {
            map.set(ex.exerciseId, s.weightKg);
          }
        }
      }
    }
    return map;
  }, [sessions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'All' && ex.muscleGroup !== muscleFilter) {
        return false;
      }
      if (equipmentFilter !== 'All' && ex.equipment !== equipmentFilter) {
        return false;
      }
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.muscleGroup.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exercises, query, muscleFilter, equipmentFilter]);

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

  const handleOpenDetail = (exercise: Exercise) => {
    void Haptics.selectionAsync();
    setSelectedExercise(exercise);
    detailRef.current?.present();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Exercises</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filtered.length}</Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search movements, muscles, equipment..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              style={styles.clearBtn}
            >
              <X size={16} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filtersGroup}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {MUSCLE_FILTERS.map((m) => (
              <Chip
                key={m}
                label={m}
                selected={muscleFilter === m}
                onPress={() => setMuscleFilter(m)}
              />
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {EQUIPMENT_FILTERS.map((eq) => (
              <Chip
                key={eq}
                label={eq === 'All' ? 'All Equipment' : eq}
                selected={equipmentFilter === eq}
                onPress={() => setEquipmentFilter(eq)}
              />
            ))}
          </ScrollView>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const bestKg = bestWeightByExercise.get(item.id);
          return (
            <Card
              onPress={() => handleOpenDetail(item)}
              style={styles.exerciseCard}
            >
              <View style={styles.cardRow}>
                <View style={styles.cardInfo}>
                  <Text style={styles.exName}>{item.name}</Text>
                  <Text style={styles.exMeta}>
                    {item.muscleGroup} · {item.equipment}
                  </Text>
                </View>

                <View style={styles.cardRight}>
                  {bestKg ? (
                    <View style={styles.prChip}>
                      <Trophy size={11} color={colors.accent} />
                      <Text style={styles.prChipText}>
                        {formatWeight(bestKg, unit)}
                      </Text>
                    </View>
                  ) : null}
                  <ChevronRight size={17} color={colors.textMuted} />
                </View>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Matching Exercises</Text>
            <Text style={styles.emptyBody}>
              Try clearing a muscle or equipment filter to see more movements.
            </Text>
          </Card>
        }
      />

      <BottomSheetModal
        ref={detailRef}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBg}
        handleIndicatorStyle={styles.handle}
      >
        {selectedExercise ? (
          <BottomSheetScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetKicker}>EXERCISE DETAIL</Text>
              <Text style={styles.sheetTitle}>{selectedExercise.name}</Text>
              <View style={styles.sheetTags}>
                <Chip label={selectedExercise.muscleGroup} tone="accent" />
                <Chip label={selectedExercise.equipment} />
              </View>
            </View>

            <Card elevated style={styles.chartCard}>
              <Text style={styles.blockLabel}>ESTIMATED 1RM PROGRESSION</Text>
              <ExerciseProgressionChart
                exerciseId={selectedExercise.id}
                sessions={sessions}
                unit={unit}
                mode="1rm"
                height={145}
                widthOffset={96}
              />
            </Card>

            <Card elevated style={styles.cuesCard}>
              <Text style={styles.blockLabel}>FORM CUES</Text>
              <View style={styles.cuesList}>
                {selectedExercise.cues.map((cue, idx) => (
                  <View key={cue} style={styles.cueRow}>
                    <View style={styles.cueNum}>
                      <Text style={styles.cueNumText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.cueText}>{cue}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </BottomSheetScrollView>
        ) : null}
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topSection: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerRow: {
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
  countBadge: {
    minWidth: 34,
    height: 28,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textSecondary,
    ...tabularNums,
  },
  searchBox: {
    minHeight: layout.minTapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    color: colors.textPrimary,
    paddingVertical: 10,
  },
  clearBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersGroup: {
    gap: spacing.xs,
  },
  chipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    gap: spacing.xs,
  },
  exerciseCard: {
    paddingVertical: 14,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  exName: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  exMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  prChipText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.accent,
    ...tabularNums,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  emptyBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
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
  sheetContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  sheetHeader: {
    gap: 6,
  },
  sheetKicker: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
  },
  sheetTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 23,
    color: colors.textPrimary,
  },
  sheetTags: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  chartCard: {
    gap: spacing.xs,
  },
  blockLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  cuesCard: {
    gap: spacing.sm,
  },
  cuesList: {
    gap: spacing.sm,
  },
  cueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cueNum: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  cueNumText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.accent,
    ...tabularNums,
  },
  cueText: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});

import React, { useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { Check, Plus, Search } from 'lucide-react-native';

import { Chip } from '@/components/ui/Chip';
import { PressableScale } from '@/components/ui/PressableScale';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import { colors, fontFamilies, layout, radius, spacing } from '@/theme/tokens';
import { Exercise, MuscleGroup } from '@/types/workout';

const MUSCLE_FILTERS: ('All' | MuscleGroup)[] = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
];

export interface ExercisePickerSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  selectedIds?: string[];
  title?: string;
  onSelectExercise: (exercise: Exercise) => void;
}

export function ExercisePickerSheet({
  sheetRef,
  selectedIds = [],
  title = 'Add Exercise',
  onSelectExercise,
}: ExercisePickerSheetProps) {
  const exercises = useWorkoutStore((s) => s.exercises);
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<'All' | MuscleGroup>('All');

  const snapPoints = useMemo(() => ['75%', '92%'], []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscle !== 'All' && ex.muscleGroup !== muscle) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exercises, query, muscle]);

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
      keyboardBehavior="extend"
      keyboardBlurBehavior="restore"
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.searchWrap}>
          <Search size={17} color={colors.textMuted} />
          <BottomSheetTextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search exercise or equipment..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {MUSCLE_FILTERS.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={muscle === item}
              onPress={() => setMuscle(item)}
            />
          ))}
        </ScrollView>
      </View>

      <BottomSheetFlatList
        data={filtered}
        keyExtractor={(item: Exercise) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }: { item: Exercise }) => {
          const alreadyAdded = selectedIds.includes(item.id);
          return (
            <PressableScale
              disabled={alreadyAdded}
              onPress={() => {
                onSelectExercise(item);
                sheetRef.current?.dismiss();
              }}
              haptic="selection"
              highlightBorder
              style={[styles.row, alreadyAdded && styles.rowDisabled]}
            >
              <View style={styles.rowText}>
                <Text style={styles.exName}>{item.name}</Text>
                <Text style={styles.exMeta}>
                  {item.muscleGroup} · {item.equipment}
                </Text>
              </View>
              <View
                style={[
                  styles.addBadge,
                  alreadyAdded && styles.addedBadge,
                ]}
              >
                {alreadyAdded ? (
                  <Check size={16} color={colors.textMuted} />
                ) : (
                  <Plus size={18} color={colors.onAccent} />
                )}
              </View>
            </PressableScale>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No exercises match your search.</Text>
          </View>
        }
      />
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
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 19,
    color: colors.textPrimary,
  },
  searchWrap: {
    minHeight: layout.minTapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceElevated,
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
  chipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.xs,
  },
  row: {
    minHeight: 58,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowDisabled: {
    opacity: 0.48,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  exName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  exMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  addBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedBadge: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  empty: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
});

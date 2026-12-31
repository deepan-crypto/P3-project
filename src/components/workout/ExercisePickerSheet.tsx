import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, Plus, Search } from 'lucide-react-native';

import { AppBottomSheet } from '@/components/ui/AppBottomSheet';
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
  visible: boolean;
  onClose: () => void;
  selectedIds?: string[];
  title?: string;
  onSelectExercise: (exercise: Exercise) => void;
}

export function ExercisePickerSheet({
  visible,
  onClose,
  selectedIds = [],
  title = 'Add Exercise',
  onSelectExercise,
}: ExercisePickerSheetProps) {
  const exercises = useWorkoutStore((s) => s.exercises);
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<'All' | MuscleGroup>('All');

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

  const headerNode = (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.searchWrap}>
        <Search size={17} color={colors.textMuted} />
        <TextInput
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
  );

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={['75%', '92%']}
      header={headerNode}
      contentContainerStyle={styles.listContent}
    >
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No exercises match your search.</Text>
        </View>
      ) : (
        filtered.map((item) => {
          const alreadyAdded = selectedIds.includes(item.id);
          return (
            <PressableScale
              key={item.id}
              disabled={alreadyAdded}
              onPress={() => {
                onSelectExercise(item);
                onClose();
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
                style={[styles.addBadge, alreadyAdded && styles.addedBadge]}
              >
                {alreadyAdded ? (
                  <Check size={16} color={colors.textMuted} />
                ) : (
                  <Plus size={18} color={colors.onAccent} />
                )}
              </View>
            </PressableScale>
          );
        })
      )}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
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

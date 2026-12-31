import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PressableScale } from '@/components/ui/PressableScale';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import {
  Exercise,
  MuscleGroup,
  RestDurationOption,
  WorkoutExercise,
  WorkoutRoutine,
} from '@/types/workout';

const MUSCLE_FILTERS: ('All' | MuscleGroup)[] = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
];

const REST_OPTIONS: RestDurationOption[] = [60, 90, 120];

export interface RoutineBuilderModalProps {
  visible: boolean;
  editingRoutine: WorkoutRoutine | null;
  onClose: () => void;
}

interface DraftExercise {
  exerciseId: string;
  setsCount: number;
  targetReps: number;
  restSeconds: number;
  defaultWeightKg: number;
}

export function RoutineBuilderModal({
  visible,
  editingRoutine,
  onClose,
}: RoutineBuilderModalProps) {
  const reducedMotion = useReducedMotion();
  const exercises = useWorkoutStore((s) => s.exercises);
  const defaultRestSeconds = useWorkoutStore((s) => s.defaultRestSeconds);
  const createRoutine = useWorkoutStore((s) => s.createRoutine);
  const updateRoutine = useWorkoutStore((s) => s.updateRoutine);

  const [name, setName] = useState('');
  const [drafts, setDrafts] = useState<DraftExercise[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');

  useEffect(() => {
    if (!visible) return;
    setPickerOpen(false);
    setSearchQuery('');
    setMuscleFilter('All');
    if (editingRoutine) {
      setName(editingRoutine.name);
      setDrafts(
        editingRoutine.exercises.map((item) => ({
          exerciseId: item.exerciseId,
          setsCount: Math.max(1, item.sets.length),
          targetReps: item.sets[0]?.reps ?? 10,
          restSeconds: item.restSeconds,
          defaultWeightKg: item.sets[0]?.weightKg ?? 20,
        }))
      );
    } else {
      setName('');
      setDrafts([]);
    }
  }, [visible, editingRoutine]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'All' && ex.muscleGroup !== muscleFilter) {
        return false;
      }
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exercises, searchQuery, muscleFilter]);

  const handleAddExercise = (ex: Exercise) => {
    if (drafts.some((d) => d.exerciseId === ex.id)) return;
    void Haptics.selectionAsync();
    setDrafts((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        setsCount: 3,
        targetReps: 10,
        restSeconds: defaultRestSeconds,
        defaultWeightKg: ex.equipment === 'Bodyweight' ? 0 : 20,
      },
    ]);
    setPickerOpen(false);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= drafts.length) return;
    void Haptics.selectionAsync();
    setDrafts((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleRemove = (exerciseId: string) => {
    void Haptics.selectionAsync();
    setDrafts((prev) => prev.filter((d) => d.exerciseId !== exerciseId));
  };

  const updateDraft = (
    exerciseId: string,
    patch: Partial<DraftExercise>
  ) => {
    setDrafts((prev) =>
      prev.map((d) => (d.exerciseId === exerciseId ? { ...d, ...patch } : d))
    );
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Routine Name Required', 'Give your routine a short name.');
      return;
    }
    if (drafts.length === 0) {
      Alert.alert(
        'Add Exercises',
        'Include at least one exercise before saving.'
      );
      return;
    }

    const builtExercises: WorkoutExercise[] = drafts.map((d, exIdx) => ({
      exerciseId: d.exerciseId,
      restSeconds: d.restSeconds,
      sets: Array.from({ length: d.setsCount }, (_, setIdx) => ({
        id: `tpl-${Date.now()}-${exIdx}-${setIdx}`,
        weightKg: d.defaultWeightKg,
        reps: d.targetReps,
        completed: false,
      })),
    }));

    const totalSets = drafts.reduce((sum, d) => sum + d.setsCount, 0);
    const estimatedMinutes = Math.max(15, Math.round(totalSets * 3.2));

    if (editingRoutine) {
      updateRoutine({
        id: editingRoutine.id,
        name: trimmed,
        estimatedMinutes,
        exercises: builtExercises,
      });
    } else {
      createRoutine({
        name: trimmed,
        estimatedMinutes,
        exercises: builtExercises,
      });
    }

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close routine builder"
            onPress={onClose}
            style={styles.headerBtn}
          >
            <X size={20} color={colors.textSecondary} />
          </Pressable>
          <Text style={styles.headerTitle}>
            {pickerOpen
              ? 'Select Exercise'
              : editingRoutine
                ? 'Edit Routine'
                : 'New Routine'}
          </Text>
          {pickerOpen ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setPickerOpen(false)}
              style={styles.headerBtn}
            >
              <Text style={styles.doneLink}>Back</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save routine"
              onPress={handleSave}
              style={styles.savePill}
            >
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          )}
        </View>

        {pickerOpen ? (
          <View style={styles.flex}>
            <View style={styles.pickerFilters}>
              <View style={styles.searchWrap}>
                <Search size={17} color={colors.textMuted} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search exercises..."
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                />
              </View>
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
            </View>
            <ScrollView
              contentContainerStyle={styles.pickerList}
              keyboardShouldPersistTaps="handled"
            >
              {filteredExercises.map((ex) => {
                const added = drafts.some((d) => d.exerciseId === ex.id);
                return (
                  <PressableScale
                    key={ex.id}
                    disabled={added}
                    onPress={() => handleAddExercise(ex)}
                    style={[styles.pickerRow, added && styles.pickerRowAdded]}
                  >
                    <View style={styles.pickerText}>
                      <Text style={styles.pickerName}>{ex.name}</Text>
                      <Text style={styles.pickerMeta}>
                        {ex.muscleGroup} · {ex.equipment}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.pickerAction,
                        added && styles.pickerActionDone,
                      ]}
                    >
                      {added ? (
                        <Check size={16} color={colors.textMuted} />
                      ) : (
                        <Plus size={17} color={colors.onAccent} />
                      )}
                    </View>
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.nameSection}>
              <Text style={styles.fieldLabel}>ROUTINE NAME</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g., Upper Power"
                placeholderTextColor={colors.textMuted}
                style={styles.nameInput}
              />
            </View>

            <View style={styles.exercisesHeader}>
              <Text style={styles.fieldLabel}>
                EXERCISES ({drafts.length})
              </Text>
            </View>

            {drafts.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  No exercises added yet. Tap below to pick movements from the
                  library.
                </Text>
              </Card>
            ) : null}

            {drafts.map((draft, index) => {
              const ex = exercises.find((e) => e.id === draft.exerciseId);
              return (
                <Animated.View
                  key={draft.exerciseId}
                  layout={
                    reducedMotion
                      ? undefined
                      : LinearTransition.springify().damping(20)
                  }
                >
                  <Card style={styles.draftCard}>
                    <View style={styles.draftTop}>
                      <View style={styles.draftTitleWrap}>
                        <Text style={styles.draftTitle}>
                          {ex?.name ?? 'Exercise'}
                        </Text>
                        <Text style={styles.draftMeta}>
                          {ex?.muscleGroup} · {ex?.equipment}
                        </Text>
                      </View>
                      <View style={styles.reorderGroup}>
                        <Pressable
                          accessibilityLabel="Move up"
                          disabled={index === 0}
                          onPress={() => handleMove(index, -1)}
                          style={[
                            styles.iconBtn,
                            index === 0 && styles.iconBtnDisabled,
                          ]}
                        >
                          <ArrowUp size={16} color={colors.textSecondary} />
                        </Pressable>
                        <Pressable
                          accessibilityLabel="Move down"
                          disabled={index === drafts.length - 1}
                          onPress={() => handleMove(index, 1)}
                          style={[
                            styles.iconBtn,
                            index === drafts.length - 1 &&
                              styles.iconBtnDisabled,
                          ]}
                        >
                          <ArrowDown size={16} color={colors.textSecondary} />
                        </Pressable>
                        <Pressable
                          accessibilityLabel="Remove exercise"
                          onPress={() => handleRemove(draft.exerciseId)}
                          style={styles.iconBtn}
                        >
                          <Trash2 size={16} color={colors.alert} />
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.steppersRow}>
                      <View style={styles.stepperBlock}>
                        <Text style={styles.stepperLabel}>SETS</Text>
                        <View style={styles.stepperControl}>
                          <Pressable
                            onPress={() =>
                              updateDraft(draft.exerciseId, {
                                setsCount: Math.max(1, draft.setsCount - 1),
                              })
                            }
                            style={styles.stepBtn}
                          >
                            <Minus size={15} color={colors.textPrimary} />
                          </Pressable>
                          <Text style={styles.stepValue}>{draft.setsCount}</Text>
                          <Pressable
                            onPress={() =>
                              updateDraft(draft.exerciseId, {
                                setsCount: Math.min(10, draft.setsCount + 1),
                              })
                            }
                            style={styles.stepBtn}
                          >
                            <Plus size={15} color={colors.textPrimary} />
                          </Pressable>
                        </View>
                      </View>

                      <View style={styles.stepperBlock}>
                        <Text style={styles.stepperLabel}>TARGET REPS</Text>
                        <View style={styles.stepperControl}>
                          <Pressable
                            onPress={() =>
                              updateDraft(draft.exerciseId, {
                                targetReps: Math.max(1, draft.targetReps - 1),
                              })
                            }
                            style={styles.stepBtn}
                          >
                            <Minus size={15} color={colors.textPrimary} />
                          </Pressable>
                          <Text style={styles.stepValue}>
                            {draft.targetReps}
                          </Text>
                          <Pressable
                            onPress={() =>
                              updateDraft(draft.exerciseId, {
                                targetReps: Math.min(30, draft.targetReps + 1),
                              })
                            }
                            style={styles.stepBtn}
                          >
                            <Plus size={15} color={colors.textPrimary} />
                          </Pressable>
                        </View>
                      </View>
                    </View>

                    <View style={styles.restRow}>
                      <Text style={styles.stepperLabel}>REST</Text>
                      <View style={styles.restChips}>
                        {REST_OPTIONS.map((sec) => (
                          <Chip
                            key={sec}
                            label={`${sec}s`}
                            selected={draft.restSeconds === sec}
                            onPress={() =>
                              updateDraft(draft.exerciseId, {
                                restSeconds: sec,
                              })
                            }
                          />
                        ))}
                      </View>
                    </View>
                  </Card>
                </Animated.View>
              );
            })}

            <Button
              title="Add Exercise"
              variant="secondary"
              fullWidth
              icon={<Plus size={18} color={colors.textPrimary} />}
              onPress={() => setPickerOpen(true)}
            />
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    minHeight: 58,
    paddingHorizontal: layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerBtn: {
    minWidth: layout.minTapTarget,
    minHeight: layout.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  doneLink: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.accent,
  },
  savePill: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.onAccent,
  },
  scrollContent: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  nameSection: {
    gap: spacing.xs,
  },
  fieldLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  nameInput: {
    minHeight: 50,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  exercisesHeader: {
    marginTop: 4,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  draftCard: {
    gap: spacing.sm,
  },
  draftTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  draftTitleWrap: {
    flex: 1,
    gap: 2,
  },
  draftTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  draftMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  reorderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnDisabled: {
    opacity: 0.35,
  },
  steppersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepperBlock: {
    flex: 1,
    gap: 6,
  },
  stepperLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  stepperControl: {
    minHeight: layout.minTapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 6,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 16,
    color: colors.textPrimary,
    ...tabularNums,
  },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restChips: {
    flexDirection: 'row',
    gap: 6,
  },
  pickerFilters: {
    padding: layout.screenPadding,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  searchWrap: {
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
  },
  chipsRow: {
    gap: spacing.xs,
  },
  pickerList: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.xs,
  },
  pickerRow: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerRowAdded: {
    opacity: 0.48,
  },
  pickerText: {
    flex: 1,
    gap: 2,
  },
  pickerName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  pickerMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  pickerAction: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerActionDone: {
    backgroundColor: colors.surfaceElevated,
  },
});

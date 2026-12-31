import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Clock,
  Edit3,
  Play,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PressableScale } from '@/components/ui/PressableScale';
import { RoutineBuilderModal } from '@/components/workout/RoutineBuilderModal';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { WorkoutRoutine } from '@/types/workout';

export default function WorkoutsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const previewRef = useRef<BottomSheetModal>(null);

  const routines = useWorkoutStore((s) => s.routines);
  const exercises = useWorkoutStore((s) => s.exercises);
  const startWorkoutFromRoutine = useWorkoutStore(
    (s) => s.startWorkoutFromRoutine
  );
  const deleteRoutine = useWorkoutStore((s) => s.deleteRoutine);

  const [previewRoutineId, setPreviewRoutineId] = useState<string | null>(null);
  const [builderVisible, setBuilderVisible] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<WorkoutRoutine | null>(
    null
  );

  const previewRoutine = useMemo(
    () => routines.find((r) => r.id === previewRoutineId) ?? null,
    [routines, previewRoutineId]
  );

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

  const handleOpenPreview = (routine: WorkoutRoutine) => {
    setPreviewRoutineId(routine.id);
    previewRef.current?.present();
  };

  const handleStartRoutine = (routineId: string) => {
    previewRef.current?.dismiss();
    startWorkoutFromRoutine(routineId);
    router.push('/workout/active');
  };

  const handleCreateNew = () => {
    void Haptics.selectionAsync();
    setEditingRoutine(null);
    setBuilderVisible(true);
  };

  const handleEdit = (routine: WorkoutRoutine) => {
    previewRef.current?.dismiss();
    setEditingRoutine(routine);
    setBuilderVisible(true);
  };

  const handleDelete = (routine: WorkoutRoutine) => {
    Alert.alert(
      'Delete Routine?',
      `Remove "${routine.name}" from your saved routines?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            previewRef.current?.dismiss();
            deleteRoutine(routine.id);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Workouts</Text>
            <Text style={styles.subtitle}>
              Tap any routine to preview or build your own
            </Text>
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Create new routine"
            onPress={handleCreateNew}
            haptic="light"
            style={styles.newBtn}
          >
            <Plus size={18} color={colors.onAccent} strokeWidth={2.6} />
            <Text style={styles.newBtnText}>New</Text>
          </PressableScale>
        </View>

        {routines.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Routines Yet</Text>
            <Text style={styles.emptyBody}>
              Build a custom template so you can jump straight into your split.
            </Text>
            <Button title="Create Routine" onPress={handleCreateNew} />
          </Card>
        ) : (
          <View style={styles.list}>
            {routines.map((routine) => {
              const totalSets = routine.exercises.reduce(
                (acc, ex) => acc + ex.sets.length,
                0
              );
              const muscleSet = new Set<string>();
              for (const item of routine.exercises) {
                const ex = exercises.find((e) => e.id === item.exerciseId);
                if (ex) muscleSet.add(ex.muscleGroup);
              }
              const previewNames = routine.exercises
                .slice(0, 3)
                .map(
                  (item) =>
                    exercises.find((e) => e.id === item.exerciseId)?.name ??
                    'Exercise'
                )
                .join(' · ');

              return (
                <Card
                  key={routine.id}
                  onPress={() => handleOpenPreview(routine)}
                  style={styles.routineCard}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleWrap}>
                      <Text style={styles.routineName}>{routine.name}</Text>
                      <View style={styles.metaRow}>
                        <Clock size={13} color={colors.textMuted} />
                        <Text style={styles.metaText}>
                          {routine.estimatedMinutes} min ·{' '}
                          {routine.exercises.length} exercises · {totalSets}{' '}
                          sets
                        </Text>
                      </View>
                    </View>

                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={`Start ${routine.name}`}
                      onPress={() => handleStartRoutine(routine.id)}
                      haptic="light"
                      style={styles.quickPlayBtn}
                    >
                      <Play
                        size={16}
                        color={colors.onAccent}
                        fill={colors.onAccent}
                      />
                    </PressableScale>
                  </View>

                  <Text numberOfLines={2} style={styles.exercisePreview}>
                    {previewNames}
                    {routine.exercises.length > 3
                      ? ` +${routine.exercises.length - 3} more`
                      : ''}
                  </Text>

                  <View style={styles.tagsRow}>
                    {Array.from(muscleSet).map((m) => (
                      <Chip key={m} label={m} />
                    ))}
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheetModal
        ref={previewRef}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBg}
        handleIndicatorStyle={styles.handle}
      >
        {previewRoutine ? (
          <View style={styles.sheetRoot}>
            <BottomSheetScrollView
              contentContainerStyle={styles.sheetScroll}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sheetHeader}>
                <View style={styles.sheetTitleBlock}>
                  <Text style={styles.sheetKicker}>ROUTINE PREVIEW</Text>
                  <Text style={styles.sheetTitle}>{previewRoutine.name}</Text>
                  <Text style={styles.metaText}>
                    {previewRoutine.estimatedMinutes} min ·{' '}
                    {previewRoutine.exercises.length} exercises
                  </Text>
                </View>

                <View style={styles.sheetHeaderActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Edit routine"
                    onPress={() => handleEdit(previewRoutine)}
                    style={styles.sheetIconBtn}
                  >
                    <Edit3 size={17} color={colors.textPrimary} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete routine"
                    onPress={() => handleDelete(previewRoutine)}
                    style={styles.sheetIconBtn}
                  >
                    <Trash2 size={17} color={colors.alert} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.previewList}>
                {previewRoutine.exercises.map((item, idx) => {
                  const ex = exercises.find((e) => e.id === item.exerciseId);
                  const workingSets = item.sets.filter((s) => !s.isWarmup);
                  const targetReps = workingSets[0]?.reps ?? item.sets[0]?.reps ?? 10;
                  return (
                    <Card
                      key={item.exerciseId}
                      elevated
                      style={styles.previewRowCard}
                    >
                      <View style={styles.previewRow}>
                        <View style={styles.previewIndex}>
                          <Text style={styles.previewIndexText}>{idx + 1}</Text>
                        </View>
                        <View style={styles.previewInfo}>
                          <Text style={styles.previewName}>
                            {ex?.name ?? 'Exercise'}
                          </Text>
                          <Text style={styles.previewDetail}>
                            {item.sets.length} sets × {targetReps} reps · Rest{' '}
                            {item.restSeconds}s
                          </Text>
                        </View>
                      </View>
                    </Card>
                  );
                })}
              </View>
            </BottomSheetScrollView>

            <View
              style={[
                styles.stickyFooter,
                { paddingBottom: Math.max(insets.bottom, spacing.md) },
              ]}
            >
              <Button
                title="Start Workout"
                fullWidth
                icon={
                  <Play
                    size={16}
                    color={colors.onAccent}
                    fill={colors.onAccent}
                  />
                }
                onPress={() => handleStartRoutine(previewRoutine.id)}
              />
            </View>
          </View>
        ) : null}
      </BottomSheetModal>

      <RoutineBuilderModal
        visible={builderVisible}
        editingRoutine={editingRoutine}
        onClose={() => setBuilderVisible(false)}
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
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  newBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  newBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.onAccent,
  },
  list: {
    gap: layout.cardGap,
  },
  routineCard: {
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 4,
  },
  routineName: {
    fontFamily: fontFamilies.bold,
    fontSize: 19,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  metaRow: {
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
  quickPlayBtn: {
    width: layout.minTapTarget,
    height: layout.minTapTarget,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exercisePreview: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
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
  sheetRoot: {
    flex: 1,
  },
  sheetScroll: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 110,
    gap: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sheetTitleBlock: {
    flex: 1,
    gap: 4,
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
  sheetHeaderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  sheetIconBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewList: {
    gap: spacing.xs,
  },
  previewRowCard: {
    paddingVertical: 12,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  previewIndex: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIndexText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.accent,
    ...tabularNums,
  },
  previewInfo: {
    flex: 1,
    gap: 2,
  },
  previewName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  previewDetail: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});

import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Flame,
  Minus,
  Plus,
  Search,
  Trash2,
  Utensils,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { AppBottomSheet } from '@/components/ui/AppBottomSheet';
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
import { FoodCategory, FoodItem, MealSlot } from '@/types/workout';
import { showNotice } from '@/utils/confirm';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/haptics';

const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
const FOOD_CATEGORIES: ('All' | FoodCategory)[] = [
  'All',
  'Protein',
  'Carbs',
  'Fats',
  'Meal',
];

export default function DietScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const dietPlans = useWorkoutStore((s) => s.dietPlans);
  const activeDietPlanId = useWorkoutStore((s) => s.activeDietPlanId);
  const foodCatalog = useWorkoutStore((s) => s.foodCatalog);
  const foodLog = useWorkoutStore((s) => s.foodLog);
  const setActiveDietPlan = useWorkoutStore((s) => s.setActiveDietPlan);
  const addFoodToLog = useWorkoutStore((s) => s.addFoodToLog);
  const updateFoodServings = useWorkoutStore((s) => s.updateFoodServings);
  const removeFoodEntry = useWorkoutStore((s) => s.removeFoodEntry);

  const [pickerMeal, setPickerMeal] = useState<MealSlot | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodCategory>(
    'All'
  );
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  const activePlan = useMemo(
    () =>
      dietPlans.find((p) => p.id === activeDietPlanId) ?? dietPlans[0],
    [dietPlans, activeDietPlanId]
  );

  const totals = useMemo(() => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    for (const entry of foodLog) {
      calories += entry.calories;
      protein += entry.proteinG;
      carbs += entry.carbsG;
      fat += entry.fatG;
    }
    return { calories, protein, carbs, fat };
  }, [foodLog]);

  const remainingCalories = activePlan.dailyCalorieTarget - totals.calories;
  const isOverTarget = remainingCalories < 0;
  const calorieProgress = Math.min(
    1,
    activePlan.dailyCalorieTarget > 0
      ? totals.calories / activePlan.dailyCalorieTarget
      : 0
  );

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return foodCatalog.filter((f) => {
      if (categoryFilter !== 'All' && f.category !== categoryFilter) {
        return false;
      }
      if (q && !f.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [foodCatalog, searchQuery, categoryFilter]);

  const openFoodPicker = (meal: MealSlot) => {
    hapticSelection();
    setCustomMode(false);
    setSearchQuery('');
    setCategoryFilter('All');
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setPickerMeal(meal);
  };

  const handleSelectCatalogFood = (food: FoodItem) => {
    if (!pickerMeal) return;
    addFoodToLog({
      foodId: food.id,
      name: food.name,
      meal: pickerMeal,
      servings: 1,
      caloriesPerServing: food.calories,
      proteinPerServing: food.proteinG,
      carbsPerServing: food.carbsG,
      fatPerServing: food.fatG,
    });
    hapticSuccess();
    setPickerMeal(null);
  };

  const handleAddCustomFood = () => {
    if (!pickerMeal) return;
    const trimmed = customName.trim();
    const kcal = parseInt(customCalories, 10);
    if (!trimmed || Number.isNaN(kcal) || kcal <= 0) {
      showNotice(
        'Enter Food & Calories',
        'Provide a food name and valid calorie amount.'
      );
      return;
    }
    const p = Math.max(0, parseInt(customProtein || '0', 10) || 0);
    const c = Math.max(0, parseInt(customCarbs || '0', 10) || 0);
    const f = Math.max(0, parseInt(customFat || '0', 10) || 0);

    addFoodToLog({
      name: trimmed,
      meal: pickerMeal,
      servings: 1,
      caloriesPerServing: kcal,
      proteinPerServing: p,
      carbsPerServing: c,
      fatPerServing: f,
    });
    hapticSuccess();
    setPickerMeal(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)');
            }
          }}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </PressableScale>
        <Text style={styles.screenTitle}>Diet & Calories</Text>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Log food"
          onPress={() => openFoodPicker('Dinner')}
          haptic="light"
          style={styles.addHeaderBtn}
        >
          <Plus size={17} color={colors.onAccent} strokeWidth={2.5} />
          <Text style={styles.addHeaderText}>Log</Text>
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Calorie Calculator Card */}
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(220).delay(20)
          }
        >
          <Card style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryCalBlock}>
                <Text style={styles.sectionLabel}>CALORIES EATEN TODAY</Text>
                <View style={styles.calRow}>
                  <AnimatedNumber
                    value={totals.calories}
                    duration={380}
                    formatter={(v) => Math.round(v).toLocaleString('en-US')}
                    style={styles.calMain}
                  />
                  <Text style={styles.calTarget}>
                    / {activePlan.dailyCalorieTarget.toLocaleString('en-US')} kcal
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.remainingPill,
                  isOverTarget ? styles.remainingOver : styles.remainingOk,
                ]}
              >
                <Flame
                  size={13}
                  color={isOverTarget ? colors.alert : colors.accent}
                />
                <Text
                  style={[
                    styles.remainingText,
                    isOverTarget
                      ? styles.remainingTextOver
                      : styles.remainingTextOk,
                  ]}
                >
                  {isOverTarget
                    ? `+${Math.abs(remainingCalories)} over`
                    : `${remainingCalories} left`}
                </Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.round(calorieProgress * 100)}%` },
                  isOverTarget && styles.progressFillOver,
                ]}
              />
            </View>

            <View style={styles.macrosRow}>
              <View style={styles.macroCol}>
                <Text style={styles.macroLabel}>PROTEIN</Text>
                <Text style={styles.macroVal}>
                  {totals.protein}g{' '}
                  <Text style={styles.macroTarget}>
                    / {activePlan.proteinTargetG}g
                  </Text>
                </Text>
              </View>
              <View style={styles.macroCol}>
                <Text style={styles.macroLabel}>CARBS</Text>
                <Text style={styles.macroVal}>
                  {totals.carbs}g{' '}
                  <Text style={styles.macroTarget}>
                    / {activePlan.carbsTargetG}g
                  </Text>
                </Text>
              </View>
              <View style={styles.macroCol}>
                <Text style={styles.macroLabel}>FATS</Text>
                <Text style={styles.macroVal}>
                  {totals.fat}g{' '}
                  <Text style={styles.macroTarget}>
                    / {activePlan.fatTargetG}g
                  </Text>
                </Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Diet Plan Selector */}
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(220).delay(70)
          }
          style={styles.planSection}
        >
          <Text style={styles.sectionLabel}>DIET PLAN</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.planChipsRow}
          >
            {dietPlans.map((plan) => (
              <Chip
                key={plan.id}
                label={`${plan.name} · ${plan.dailyCalorieTarget}`}
                selected={plan.id === activePlan.id}
                onPress={() => setActiveDietPlan(plan.id)}
              />
            ))}
          </ScrollView>

          <Card elevated style={styles.planCard}>
            <View style={styles.planCardTop}>
              <Utensils size={16} color={colors.accent} />
              <View style={styles.planHeaderText}>
                <Text style={styles.planTitle}>{activePlan.name}</Text>
                <Text style={styles.planSub}>{activePlan.goalLabel}</Text>
              </View>
            </View>
            <View style={styles.planMealsGrid}>
              {activePlan.meals.map((m) => (
                <View key={m.meal} style={styles.planMealRow}>
                  <View style={styles.planMealLeft}>
                    <Text style={styles.planMealSlot}>
                      {m.meal} · {m.title}
                    </Text>
                    <Text style={styles.planMealFoods} numberOfLines={2}>
                      {m.suggestedFoods.join(', ')}
                    </Text>
                  </View>
                  <Text style={styles.planMealKcal}>
                    ~{m.targetCalories} kcal
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        {/* Foods Eaten Today + Calorie Calculation */}
        <View style={styles.mealsSection}>
          <Text style={styles.sectionLabel}>WHAT YOU ATE TODAY</Text>

          {MEAL_SLOTS.map((mealSlot) => {
            const entries = foodLog.filter((f) => f.meal === mealSlot);
            const mealKcal = entries.reduce((sum, e) => sum + e.calories, 0);

            return (
              <Card key={mealSlot} style={styles.mealCard}>
                <View style={styles.mealHeader}>
                  <View>
                    <Text style={styles.mealTitle}>{mealSlot}</Text>
                    <Text style={styles.mealSub}>
                      {entries.length === 0
                        ? 'Nothing logged yet'
                        : `${entries.length} ${entries.length === 1 ? 'item' : 'items'} · ${mealKcal} kcal`}
                    </Text>
                  </View>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel={`Add food to ${mealSlot}`}
                    onPress={() => openFoodPicker(mealSlot)}
                    haptic="light"
                    style={styles.mealAddBtn}
                  >
                    <Plus size={15} color={colors.accent} />
                    <Text style={styles.mealAddText}>Add Food</Text>
                  </PressableScale>
                </View>

                {entries.map((entry) => (
                  <Animated.View
                    key={entry.id}
                    layout={
                      reducedMotion
                        ? undefined
                        : LinearTransition.springify().damping(20)
                    }
                    style={styles.foodRow}
                  >
                    <View style={styles.foodInfo}>
                      <Text style={styles.foodName}>{entry.name}</Text>
                      <Text style={styles.foodMacros}>
                        {entry.calories} kcal · P {entry.proteinG}g · C{' '}
                        {entry.carbsG}g · F {entry.fatG}g
                      </Text>
                    </View>

                    <View style={styles.foodControls}>
                      <View style={styles.servingBox}>
                        <Pressable
                          accessibilityLabel="Decrease servings"
                          onPress={() => {
                            hapticSelection();
                            updateFoodServings(entry.id, -0.5);
                          }}
                          style={styles.servingBtn}
                        >
                          <Minus size={13} color={colors.textPrimary} />
                        </Pressable>
                        <Text style={styles.servingText}>
                          {entry.servings}×
                        </Text>
                        <Pressable
                          accessibilityLabel="Increase servings"
                          onPress={() => {
                            hapticLight();
                            updateFoodServings(entry.id, 0.5);
                          }}
                          style={styles.servingBtn}
                        >
                          <Plus size={13} color={colors.textPrimary} />
                        </Pressable>
                      </View>

                      <Pressable
                        accessibilityLabel={`Remove ${entry.name}`}
                        onPress={() => {
                          hapticSelection();
                          removeFoodEntry(entry.id);
                        }}
                        style={styles.deleteBtn}
                      >
                        <Trash2 size={15} color={colors.alert} />
                      </Pressable>
                    </View>
                  </Animated.View>
                ))}
              </Card>
            );
          })}
        </View>
      </ScrollView>

      <AppBottomSheet
        visible={Boolean(pickerMeal)}
        onClose={() => setPickerMeal(null)}
        snapPoints={['75%', '92%']}
        header={
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTopRow}>
              <Text style={styles.sheetTitle}>
                Add to {pickerMeal ?? 'Meal'}
              </Text>
              <Chip
                label={customMode ? 'Browse Foods' : '+ Custom Food'}
                selected={customMode}
                onPress={() => setCustomMode((v) => !v)}
              />
            </View>

            {!customMode ? (
              <>
                <View style={styles.searchBox}>
                  <Search size={17} color={colors.textMuted} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search chicken, oats, eggs, rice..."
                    placeholderTextColor={colors.textMuted}
                    style={styles.searchInput}
                  />
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <Chip
                      key={cat}
                      label={cat}
                      selected={categoryFilter === cat}
                      onPress={() => setCategoryFilter(cat)}
                    />
                  ))}
                </ScrollView>
              </>
            ) : null}
          </View>
        }
      >
        {customMode ? (
          <View style={styles.customForm}>
            <Text style={styles.fieldLabel}>FOOD NAME</Text>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder="e.g., Chicken Biryani"
              placeholderTextColor={colors.textMuted}
              style={styles.formInput}
            />

            <Text style={styles.fieldLabel}>CALORIES (KCAL)</Text>
            <TextInput
              value={customCalories}
              onChangeText={(t) => setCustomCalories(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="e.g., 450"
              placeholderTextColor={colors.textMuted}
              style={styles.formInput}
            />

            <View style={styles.macroInputsRow}>
              <View style={styles.macroInputCol}>
                <Text style={styles.fieldLabel}>PROTEIN (G)</Text>
                <TextInput
                  value={customProtein}
                  onChangeText={(t) =>
                    setCustomProtein(t.replace(/[^0-9]/g, ''))
                  }
                  keyboardType="number-pad"
                  placeholder="25"
                  placeholderTextColor={colors.textMuted}
                  style={styles.formInput}
                />
              </View>
              <View style={styles.macroInputCol}>
                <Text style={styles.fieldLabel}>CARBS (G)</Text>
                <TextInput
                  value={customCarbs}
                  onChangeText={(t) => setCustomCarbs(t.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="50"
                  placeholderTextColor={colors.textMuted}
                  style={styles.formInput}
                />
              </View>
              <View style={styles.macroInputCol}>
                <Text style={styles.fieldLabel}>FAT (G)</Text>
                <TextInput
                  value={customFat}
                  onChangeText={(t) => setCustomFat(t.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="14"
                  placeholderTextColor={colors.textMuted}
                  style={styles.formInput}
                />
              </View>
            </View>

            <Button
              title="Calculate & Add Food"
              fullWidth
              onPress={handleAddCustomFood}
            />
          </View>
        ) : (
          <View style={styles.catalogList}>
            {filteredFoods.map((food) => (
              <PressableScale
                key={food.id}
                onPress={() => handleSelectCatalogFood(food)}
                haptic="selection"
                highlightBorder
                style={styles.catalogRow}
              >
                <View style={styles.catalogInfo}>
                  <Text style={styles.catalogName}>{food.name}</Text>
                  <Text style={styles.catalogMeta}>
                    {food.servingLabel} · P {food.proteinG}g · C {food.carbsG}g
                    · F {food.fatG}g
                  </Text>
                </View>
                <View style={styles.kcalBadge}>
                  <Text style={styles.kcalBadgeText}>
                    {food.calories} kcal
                  </Text>
                </View>
              </PressableScale>
            ))}
          </View>
        )}
      </AppBottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    minHeight: 58,
    paddingHorizontal: layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 19,
    color: colors.textPrimary,
  },
  addHeaderBtn: {
    minHeight: 40,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addHeaderText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.onAccent,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: layout.cardGap,
  },
  summaryCard: {
    gap: spacing.sm,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  summaryCalBlock: {
    flex: 1,
    gap: 4,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
  },
  calMain: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 28,
    color: colors.textPrimary,
    ...tabularNums,
  },
  calTarget: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textMuted,
    ...tabularNums,
  },
  remainingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  remainingOk: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accentBorder,
  },
  remainingOver: {
    backgroundColor: colors.alertMuted,
    borderColor: colors.alertBorder,
  },
  remainingText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    ...tabularNums,
  },
  remainingTextOk: {
    color: colors.accent,
  },
  remainingTextOver: {
    color: colors.alert,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  progressFillOver: {
    backgroundColor: colors.alert,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingTop: 4,
  },
  macroCol: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  macroLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.textMuted,
  },
  macroVal: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textPrimary,
    ...tabularNums,
  },
  macroTarget: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
  planSection: {
    gap: spacing.xs,
  },
  planChipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  planCard: {
    gap: spacing.sm,
  },
  planCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  planHeaderText: {
    flex: 1,
  },
  planTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  planSub: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  planMealsGrid: {
    gap: spacing.xs,
  },
  planMealRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  planMealLeft: {
    flex: 1,
    gap: 2,
  },
  planMealSlot: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  planMealFoods: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  planMealKcal: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.gold,
    ...tabularNums,
  },
  mealsSection: {
    gap: spacing.sm,
  },
  mealCard: {
    gap: spacing.sm,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  mealTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  mealSub: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  mealAddBtn: {
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mealAddText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.accent,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  foodInfo: {
    flex: 1,
    gap: 2,
  },
  foodName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  foodMacros: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  foodControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  servingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 3,
    height: 34,
    gap: 4,
  },
  servingBtn: {
    width: 26,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textPrimary,
    minWidth: 26,
    textAlign: 'center',
    ...tabularNums,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetHeader: {
    gap: spacing.sm,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  sheetTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 19,
    color: colors.textPrimary,
  },
  searchBox: {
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
  catalogList: {
    gap: spacing.xs,
  },
  catalogRow: {
    minHeight: 60,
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
  catalogInfo: {
    flex: 1,
    gap: 2,
  },
  catalogName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  catalogMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  kcalBadge: {
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  kcalBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.accent,
    ...tabularNums,
  },
  customForm: {
    gap: spacing.sm,
  },
  fieldLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  formInput: {
    minHeight: 46,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
    ...tabularNums,
  },
  macroInputsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  macroInputCol: {
    flex: 1,
    gap: 4,
  },
});

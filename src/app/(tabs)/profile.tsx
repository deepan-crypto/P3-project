import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BarChart, barDataItem } from 'react-native-gifted-charts';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  Bell,
  BellOff,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MessageSquare,
  User,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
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
  springConfig,
  tabularNums,
} from '@/theme/tokens';
import { confirmAction } from '@/utils/confirm';
import { hapticSelection, hapticSuccess } from '@/utils/haptics';
import {
  formatSessionDate,
  formatSessionFullDate,
  toLocalDateKey,
} from '@/utils/units';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

interface CalendarDayCell {
  key: string;
  dayNumber: number;
  isFuture: boolean;
  isToday: boolean;
}

function buildMonthGrid(
  year: number,
  monthIndex: number,
  todayKey: string
): (CalendarDayCell | null)[] {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0).getDate();
  const jsDay = firstDay.getDay(); // 0=Sun..6=Sat
  const leadingBlanks = jsDay === 0 ? 6 : jsDay - 1;

  const cells: (CalendarDayCell | null)[] = [];
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const cellDate = new Date(year, monthIndex, d, 12, 0, 0);
    const key = toLocalDateKey(cellDate);
    cells.push({
      key,
      dayNumber: d,
      isFuture: key > todayKey,
      isToday: key === todayKey,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

function WigglingBell({ active }: { active: boolean }) {
  const reducedMotion = useReducedMotion();
  const angle = useSharedValue(0);

  useEffect(() => {
    if (!active || reducedMotion) {
      angle.value = withTiming(0, { duration: 150 });
      return;
    }
    angle.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 110 }),
        withTiming(12, { duration: 110 }),
        withTiming(-8, { duration: 90 }),
        withTiming(0, { duration: 120 }),
        withTiming(0, { duration: 1600 })
      ),
      -1,
      false
    );
  }, [active, reducedMotion, angle]);

  const animStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ rotate: `${angle.value}deg` }],
    };
  });

  return (
    <Animated.View style={animStyle}>
      <BellRing size={18} color={colors.alert} />
    </Animated.View>
  );
}

interface CalendarDayProps {
  cell: CalendarDayCell;
  isPresent: boolean;
  onPress: () => void;
}

function CalendarDayButton({ cell, isPresent, onPress }: CalendarDayProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      scale.value = 1;
      return;
    }
    if (isPresent) {
      scale.value = withSequence(
        withTiming(0.75, { duration: 45 }),
        withSpring(1.1, springConfig.bouncy),
        withSpring(1, springConfig.snappy)
      );
    } else {
      scale.value = withSpring(1, springConfig.snappy);
    }
  }, [isPresent, reducedMotion, scale]);

  const animStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <Pressable
      disabled={cell.isFuture}
      accessibilityRole="button"
      accessibilityLabel={`${cell.key}, ${isPresent ? 'present' : 'absent'}`}
      onPress={onPress}
      style={styles.dayCell}
    >
      <Animated.View
        style={[
          styles.dayCircle,
          isPresent && styles.dayCirclePresent,
          cell.isToday && !isPresent && styles.dayCircleToday,
          cell.isFuture && styles.dayCircleFuture,
          animStyle,
        ]}
      >
        <Text
          style={[
            styles.dayNum,
            isPresent && styles.dayNumPresent,
            cell.isFuture && styles.dayNumFuture,
          ]}
        >
          {cell.dayNumber}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const membership = useWorkoutStore((s) => s.membership);
  const attendance = useWorkoutStore((s) => s.attendance);
  const feedbackEntries = useWorkoutStore((s) => s.feedbackEntries);
  const markFeePaid = useWorkoutStore((s) => s.markFeePaid);
  const markFeeUnpaid = useWorkoutStore((s) => s.markFeeUnpaid);
  const toggleFeeReminder = useWorkoutStore((s) => s.toggleFeeReminder);
  const toggleAttendanceDay = useWorkoutStore((s) => s.toggleAttendanceDay);
  const checkInToday = useWorkoutStore((s) => s.checkInToday);

  const [chartWidth, setChartWidth] = useState(
    Math.max(220, Dimensions.get('window').width - 84)
  );

  const now = new Date();
  const todayKey = toLocalDateKey(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const attendanceMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of attendance) {
      map.set(item.dateKey, item.note);
    }
    return map;
  }, [attendance]);

  const calendarCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, todayKey),
    [viewYear, viewMonth, todayKey]
  );

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
  const monthLabel = new Date(viewYear, viewMonth, 1, 12).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const monthAttendanceList = useMemo(
    () => attendance.filter((a) => a.dateKey.startsWith(monthPrefix)),
    [attendance, monthPrefix]
  );

  const attendanceStats = useMemo(() => {
    const isCurrentMonth =
      viewYear === now.getFullYear() && viewMonth === now.getMonth();
    const elapsedDays = isCurrentMonth
      ? now.getDate()
      : new Date(viewYear, viewMonth + 1, 0).getDate();
    const pct =
      elapsedDays > 0
        ? Math.min(
            100,
            Math.round((monthAttendanceList.length / elapsedDays) * 100)
          )
        : 0;

    return {
      monthCount: monthAttendanceList.length,
      monthPct: pct,
      totalVisits: attendance.length,
      checkedInToday: attendanceMap.has(todayKey),
    };
  }, [
    viewYear,
    viewMonth,
    now,
    monthAttendanceList.length,
    attendance.length,
    attendanceMap,
    todayKey,
  ]);

  const isViewingCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const dueDiffDays = useMemo(() => {
    const due = new Date(membership.dueDate);
    due.setHours(0, 0, 0, 0);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - todayStart.getTime()) / 86400000);
  }, [membership.dueDate]);

  const attendanceBarData = useMemo(() => {
    const countsByMonth = new Map<string, number>();
    for (const entry of attendance) {
      const ym = entry.dateKey.slice(0, 7);
      countsByMonth.set(ym, (countsByMonth.get(ym) ?? 0) + 1);
    }

    const months: { ym: string; label: string; visits: number; isCurrent: boolean }[] = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1, 12);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const recorded = countsByMonth.get(ym) ?? 0;
      // Blend seeded baseline for earlier months if no explicit dates exist that far back
      const fallback = offset >= 2 ? 15 + ((5 - offset) % 4) * 2 : 0;
      months.push({
        ym,
        label,
        visits: recorded > 0 ? recorded : fallback,
        isCurrent: offset === 0,
      });
    }

    const maxVisits = Math.max(...months.map((m) => m.visits), 1);
    const bars: barDataItem[] = months.map((m) => ({
      value: m.visits,
      label: m.label,
      frontColor:
        m.isCurrent || m.visits === maxVisits
          ? colors.accent
          : colors.chartBarMuted,
    }));

    return {
      bars,
      maxValue: Math.max(10, Math.ceil(maxVisits * 1.25)),
    };
  }, [attendance, now]);

  const barPlotWidth = Math.max(200, chartWidth);
  const barWidth = Math.max(18, Math.min(30, Math.floor(barPlotWidth / 10)));
  const barSpacing = Math.max(
    8,
    Math.floor((barPlotWidth - barWidth * 6) / 7)
  );

  const handlePrevMonth = () => {
    hapticSelection();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isViewingCurrentMonth) return;
    hapticSelection();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePayFee = () => {
    confirmAction({
      title: 'Confirm Fee Payment',
      message: `Mark ${membership.currencySymbol}${membership.monthlyAmount} (${membership.planName}) as paid?`,
      confirmText: 'Mark Paid',
      onConfirm: () => {
        markFeePaid('UPI / Card');
        hapticSuccess();
      },
    });
  };

  const handleCheckInToday = () => {
    if (attendanceStats.checkedInToday) return;
    checkInToday();
    hapticSuccess();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <User size={22} color={colors.onAccent} strokeWidth={2.4} />
            </View>
            <View style={styles.profileText}>
              <Text style={styles.title}>Profile</Text>
              <Text style={styles.subtitle}>
                {membership.memberName} · {membership.planName}
              </Text>
            </View>
          </View>
        </View>

        {/* Membership Fees & Reminder Section */}
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(230).delay(30)
          }
        >
          <Card
            style={[
              styles.feeCard,
              !membership.isPaid ? styles.feeCardUnpaid : styles.feeCardPaid,
            ]}
          >
            <View style={styles.feeTopRow}>
              <View style={styles.feeBadgeRow}>
                {!membership.isPaid ? (
                  <WigglingBell active={membership.reminderEnabled} />
                ) : (
                  <CheckCircle2 size={18} color={colors.accent} />
                )}
              <Text
                style={[
                  styles.feeKicker,
                  !membership.isPaid
                    ? styles.feeKickerUnpaid
                    : styles.feeKickerPaid,
                ]}
              >
                {!membership.isPaid
                  ? 'FEE PAYMENT REMINDER'
                  : 'MEMBERSHIP ACTIVE'}
              </Text>
            </View>

            <Chip
              label={membership.reminderEnabled ? 'Reminder On' : 'Muted'}
              tone={!membership.isPaid && membership.reminderEnabled ? 'alert' : 'default'}
              icon={
                membership.reminderEnabled ? (
                  <Bell
                    size={12}
                    color={
                      !membership.isPaid ? colors.alert : colors.textSecondary
                    }
                  />
                ) : (
                  <BellOff size={12} color={colors.textMuted} />
                )
              }
              onPress={toggleFeeReminder}
            />
          </View>

          <View style={styles.feeBodyRow}>
            <View style={styles.feeInfo}>
              <Text style={styles.feeStatusTitle}>
                {!membership.isPaid ? 'Monthly Fee Unpaid' : 'Fees Paid'}
              </Text>
              <Text style={styles.feeDueText}>
                {!membership.isPaid
                  ? dueDiffDays < 0
                    ? `Overdue by ${Math.abs(dueDiffDays)} ${Math.abs(dueDiffDays) === 1 ? 'day' : 'days'} (Due ${formatSessionDate(membership.dueDate)})`
                    : dueDiffDays === 0
                      ? 'Due today'
                      : `Due in ${dueDiffDays} days (${formatSessionDate(membership.dueDate)})`
                  : `Next due ${formatSessionDate(membership.dueDate)}`}
              </Text>
            </View>

            <View style={styles.amountBox}>
              <Text style={styles.amountText}>
                {membership.currencySymbol}
                {membership.monthlyAmount}
              </Text>
              <Text style={styles.amountCycle}>/mo</Text>
            </View>
          </View>

          {!membership.isPaid ? (
            <Button
              title="Pay & Mark Paid"
              variant="primary"
              fullWidth
              icon={<CreditCard size={17} color={colors.onAccent} />}
              onPress={handlePayFee}
            />
          ) : (
            <View style={styles.paidFooterRow}>
              <Text style={styles.lastPaidText}>
                {membership.lastPaidAt
                  ? `Last paid ${formatSessionDate(membership.lastPaidAt)}`
                  : 'Payment recorded'}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  hapticSelection();
                  markFeeUnpaid();
                }}
                style={styles.testUnpaidBtn}
              >
                <Text style={styles.testUnpaidText}>Mark Unpaid</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.historyBlock}>
            <Text style={styles.sectionLabel}>PAYMENT HISTORY</Text>
            {membership.paymentHistory.slice(0, 3).map((item) => (
              <View key={item.id} style={styles.paymentRow}>
                <View style={styles.paymentLeft}>
                  <Text style={styles.paymentMonth}>{item.monthLabel}</Text>
                  <Text style={styles.paymentMeta}>
                    {formatSessionDate(item.paidAt)} · {item.method}
                  </Text>
                </View>
                <View style={styles.paymentRight}>
                  <Text style={styles.paymentAmount}>
                    {membership.currencySymbol}
                    {item.amount}
                  </Text>
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>PAID</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
          </Card>
        </Animated.View>

        {/* Full Attendance Section */}
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(230).delay(90)
          }
          style={styles.attendanceHeaderRow}
        >
          <Text style={styles.sectionTitle}>Full Attendance</Text>
          <CalendarCheck2 size={18} color={colors.accent} />
        </Animated.View>

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(230).delay(130)
          }
          style={styles.statsRow}
        >
          <Card style={styles.statCard}>
            <AnimatedNumber
              value={attendanceStats.monthCount}
              duration={360}
              style={styles.statValue}
            />
            <Text style={styles.statLabel}>THIS MONTH</Text>
          </Card>
          <Card style={styles.statCard}>
            <AnimatedNumber
              value={attendanceStats.monthPct}
              duration={420}
              formatter={(v) => `${Math.round(v)}%`}
              style={styles.statValue}
            />
            <Text style={styles.statLabel}>CONSISTENCY</Text>
          </Card>
          <Card style={styles.statCard}>
            <AnimatedNumber
              value={attendanceStats.totalVisits}
              duration={420}
              style={styles.statValue}
            />
            <Text style={styles.statLabel}>TOTAL DAYS</Text>
          </Card>
        </Animated.View>

        <Button
          title={
            attendanceStats.checkedInToday
              ? 'Checked In Today ✓'
              : 'Check In Today'
          }
          variant={attendanceStats.checkedInToday ? 'secondary' : 'primary'}
          fullWidth
          disabled={attendanceStats.checkedInToday}
          onPress={handleCheckInToday}
        />

        <Card style={styles.barGraphCard}>
          <View
            style={styles.barGraphInner}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              if (w > 160) setChartWidth(w - 8);
            }}
          >
            <Text style={styles.sectionLabel}>OVERALL ATTENDANCE (6 MONTHS)</Text>
            <BarChart
              data={attendanceBarData.bars}
              width={barPlotWidth}
              height={130}
              barWidth={barWidth}
              spacing={barSpacing}
              initialSpacing={barSpacing}
              endSpacing={barSpacing}
              yAxisLabelWidth={0}
              barBorderTopLeftRadius={6}
              barBorderTopRightRadius={6}
              noOfSections={3}
              maxValue={attendanceBarData.maxValue}
              hideYAxisText
              yAxisThickness={0}
              xAxisThickness={1}
              xAxisColor={colors.border}
              rulesColor={colors.border}
              rulesType="solid"
              disableScroll
              xAxisLabelTextStyle={styles.barAxisLabel}
              isAnimated={!reducedMotion}
              animationDuration={320}
            />
          </View>
        </Card>

        <Card style={styles.calendarCard}>
          <View style={styles.monthBar}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              onPress={handlePrevMonth}
              style={styles.monthNavBtn}
            >
              <ChevronLeft size={18} color={colors.textPrimary} />
            </PressableScale>
            <Text style={styles.monthTitle}>{monthLabel}</Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Next month"
              disabled={isViewingCurrentMonth}
              onPress={handleNextMonth}
              style={[
                styles.monthNavBtn,
                isViewingCurrentMonth && styles.monthNavDisabled,
              ]}
            >
              <ChevronRight size={18} color={colors.textPrimary} />
            </PressableScale>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day, idx) => (
              <View key={`${day}-${idx}`} style={styles.weekdayCell}>
                <Text style={styles.weekdayText}>{day}</Text>
              </View>
            ))}
          </View>

          <View style={styles.grid}>
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <View key={`blank-${idx}`} style={styles.dayCell} />;
              }
              const isPresent = attendanceMap.has(cell.key);
              return (
                <CalendarDayButton
                  key={cell.key}
                  cell={cell}
                  isPresent={isPresent}
                  onPress={() => {
                    hapticSelection();
                    toggleAttendanceDay(cell.key);
                  }}
                />
              );
            })}
          </View>

          <Text style={styles.calendarHint}>
            Tap any past or today date to mark or unmark gym attendance.
          </Text>
        </Card>

        <View style={styles.logSection}>
          <Text style={styles.sectionLabel}>
            ATTENDANCE LOG ({monthAttendanceList.length})
          </Text>
          {monthAttendanceList.length === 0 ? (
            <Card style={styles.emptyLog}>
              <Text style={styles.emptyLogText}>
                No gym visits recorded in {monthLabel}.
              </Text>
            </Card>
          ) : (
            <View style={styles.logList}>
              {monthAttendanceList.map((entry) => (
                <Card key={entry.dateKey} style={styles.logRowCard}>
                  <View style={styles.logRow}>
                    <View style={styles.logDot} />
                    <View style={styles.logTextWrap}>
                      <Text style={styles.logDate}>
                        {formatSessionFullDate(`${entry.dateKey}T12:00:00`)}
                      </Text>
                      <Text style={styles.logNote}>{entry.note}</Text>
                    </View>
                    <View style={styles.presentPill}>
                      <Text style={styles.presentPillText}>PRESENT</Text>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>

        {/* Separate Feedback Section Entry */}
        <Card
          onPress={() => {
            hapticSelection();
            router.push('/feedback');
          }}
          style={styles.feedbackCard}
        >
          <View style={styles.feedbackRow}>
            <View style={styles.feedbackIconWrap}>
              <MessageSquare size={18} color={colors.accent} />
            </View>
            <View style={styles.feedbackTextWrap}>
              <Text style={styles.feedbackTitle}>Feedback</Text>
              <Text style={styles.feedbackSub}>
                Rate workouts, equipment & coaching ({feedbackEntries.length}{' '}
                submitted)
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </View>
        </Card>
      </ScrollView>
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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 28,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  feeCard: {
    gap: spacing.sm,
  },
  feeCardUnpaid: {
    backgroundColor: colors.alertMuted,
    borderColor: colors.alertBorder,
  },
  feeCardPaid: {
    borderColor: colors.accentBorder,
  },
  feeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  feeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  feeKicker: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  feeKickerUnpaid: {
    color: colors.alert,
  },
  feeKickerPaid: {
    color: colors.accent,
  },
  feeBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  feeInfo: {
    flex: 1,
    gap: 3,
  },
  feeStatusTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    color: colors.textPrimary,
  },
  feeDueText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textSecondary,
    ...tabularNums,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  amountText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    color: colors.textPrimary,
    ...tabularNums,
  },
  amountCycle: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  paidFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastPaidText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  testUnpaidBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  testUnpaidText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  historyBlock: {
    gap: spacing.xs,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: spacing.sm,
  },
  paymentLeft: {
    flex: 1,
    gap: 2,
  },
  paymentMonth: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  paymentMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  paymentRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentAmount: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textPrimary,
    ...tabularNums,
  },
  paidBadge: {
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  paidBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.accent,
  },
  attendanceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    gap: 4,
  },
  statValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    color: colors.textPrimary,
    ...tabularNums,
  },
  statLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.textMuted,
  },
  calendarCard: {
    gap: spacing.sm,
  },
  barGraphCard: {
    gap: spacing.xs,
  },
  barGraphInner: {
    width: '100%',
    gap: spacing.xs,
    overflow: 'hidden',
  },
  barAxisLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textMuted,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthNavDisabled: {
    opacity: 0.35,
  },
  monthTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCirclePresent: {
    backgroundColor: colors.accent,
  },
  dayCircleToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  dayCircleFuture: {
    opacity: 0.35,
  },
  dayNum: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
    ...tabularNums,
  },
  dayNumPresent: {
    fontFamily: fontFamilies.extraBold,
    color: colors.onAccent,
  },
  dayNumFuture: {
    color: colors.textMuted,
  },
  calendarHint: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  logSection: {
    gap: spacing.xs,
  },
  logList: {
    gap: spacing.xs,
  },
  logRowCard: {
    paddingVertical: 12,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  logTextWrap: {
    flex: 1,
    gap: 2,
  },
  logDate: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textPrimary,
    ...tabularNums,
  },
  logNote: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  presentPill: {
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  presentPillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.accent,
  },
  emptyLog: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  emptyLogText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  feedbackCard: {
    marginTop: 4,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  feedbackIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackTextWrap: {
    flex: 1,
    gap: 2,
  },
  feedbackTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  feedbackSub: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
});

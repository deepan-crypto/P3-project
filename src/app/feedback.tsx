import React, { useState } from 'react';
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
import { ArrowLeft, MessageSquare, Send, Star } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
import { AppFeedbackCategory } from '@/types/workout';
import { showNotice } from '@/utils/confirm';
import { hapticSelection, hapticSuccess } from '@/utils/haptics';
import { formatSessionDate } from '@/utils/units';

const CATEGORIES: AppFeedbackCategory[] = [
  'Workout',
  'Equipment',
  'Coach',
  'Facility',
];

export default function FeedbackScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const feedbackEntries = useWorkoutStore((s) => s.feedbackEntries);
  const submitFeedback = useWorkoutStore((s) => s.submitFeedback);

  const [category, setCategory] = useState<AppFeedbackCategory>('Workout');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = () => {
    if (!title.trim() || !message.trim()) {
      showNotice(
        'Missing Details',
        'Enter a short subject and your feedback message.'
      );
      return;
    }
    submitFeedback({
      category,
      rating,
      title,
      message,
    });
    hapticSuccess();
    setTitle('');
    setMessage('');
    setRating(5);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)/profile');
            }
          }}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </PressableScale>
        <Text style={styles.screenTitle}>Feedback</Text>
        <View style={styles.backPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(220).delay(20)
          }
        >
          <Card style={styles.formCard}>
            <View style={styles.formHeader}>
              <MessageSquare size={17} color={colors.accent} />
              <Text style={styles.sectionTitle}>Share Feedback</Text>
            </View>

            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  selected={category === cat}
                  onPress={() => setCategory(cat)}
                />
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>RATING</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= rating;
                return (
                  <Pressable
                    key={star}
                    accessibilityRole="button"
                    accessibilityLabel={`Rate ${star} stars`}
                    onPress={() => {
                      hapticSelection();
                      setRating(star);
                    }}
                    style={styles.starBtn}
                  >
                    <Star
                      size={22}
                      color={active ? colors.accent : colors.textMuted}
                      fill={active ? colors.accent : colors.transparent}
                    />
                  </Pressable>
                );
              })}
              <Text style={styles.ratingValue}>{rating}/5</Text>
            </View>

            <Text style={styles.fieldLabel}>SUBJECT</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Cable pulley #2 or Push Day difficulty"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>DETAILS</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Write your feedback for the coach or gym team..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[styles.input, styles.textarea]}
            />

            <Button
              title="Submit Feedback"
              fullWidth
              icon={<Send size={15} color={colors.onAccent} />}
              onPress={handleSubmit}
            />
          </Card>
        </Animated.View>

        <View style={styles.historyHeader}>
          <Text style={styles.fieldLabel}>
            YOUR SUBMITTED FEEDBACK ({feedbackEntries.length})
          </Text>
        </View>

        {feedbackEntries.map((entry) => (
          <Animated.View
            key={entry.id}
            layout={
              reducedMotion
                ? undefined
                : LinearTransition.springify().damping(20)
            }
          >
            <Card style={styles.entryCard}>
              <View style={styles.entryTop}>
                <View style={styles.entryMetaRow}>
                  <Chip label={entry.category} />
                  <View style={styles.ratingPill}>
                    <Star
                      size={11}
                      color={colors.accent}
                      fill={colors.accent}
                    />
                    <Text style={styles.ratingPillText}>{entry.rating}/5</Text>
                  </View>
                </View>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{entry.status}</Text>
                </View>
              </View>

              <Text style={styles.entryTitle}>{entry.title}</Text>
              <Text style={styles.entryMsg}>{entry.message}</Text>
              <Text style={styles.entryDate}>
                {formatSessionDate(entry.createdAt)}
              </Text>

              {entry.coachReply ? (
                <View style={styles.replyBox}>
                  <Text style={styles.replyLabel}>COACH RESPONSE</Text>
                  <Text style={styles.replyText}>{entry.coachReply}</Text>
                </View>
              ) : null}
            </Card>
          </Animated.View>
        ))}
      </ScrollView>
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
  backPlaceholder: {
    width: 42,
  },
  screenTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 19,
    color: colors.textPrimary,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: layout.cardGap,
  },
  formCard: {
    gap: spacing.sm,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  fieldLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
    marginTop: 2,
  },
  chipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingValue: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: 4,
    ...tabularNums,
  },
  input: {
    minHeight: 46,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  textarea: {
    minHeight: 90,
  },
  historyHeader: {
    marginTop: 4,
  },
  entryCard: {
    gap: spacing.xs,
  },
  entryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  entryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ratingPillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textPrimary,
    ...tabularNums,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  statusText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.accent,
  },
  entryTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  entryMsg: {
    fontFamily: fontFamilies.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  entryDate: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  replyBox: {
    marginTop: 4,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: 3,
  },
  replyLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.accent,
  },
  replyText: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFooter,
  BottomSheetFooterProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import Animated, {
  SlideInDown,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radius, spacing } from '@/theme/tokens';

export interface AppBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  snapPoints?: string[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function AppBottomSheet({
  visible,
  onClose,
  snapPoints: customSnapPoints,
  header,
  footer,
  children,
  contentContainerStyle,
}: AppBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const sheetRef = useRef<BottomSheetModal>(null);
  const isPresentedRef = useRef(false);

  const snapPointsKey = customSnapPoints?.join('|') ?? '70%|90%';
  const snapPoints = useMemo(
    () => (customSnapPoints ? [...customSnapPoints] : ['70%', '90%']),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapPointsKey]
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (visible && !isPresentedRef.current) {
      isPresentedRef.current = true;
      sheetRef.current?.present();
    } else if (!visible && isPresentedRef.current) {
      isPresentedRef.current = false;
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const handleNativeDismiss = useCallback(() => {
    if (isPresentedRef.current) {
      isPresentedRef.current = false;
      onClose();
    }
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        opacity={0.76}
      />
    ),
    []
  );

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) =>
      footer ? (
        <BottomSheetFooter {...props} bottomInset={0}>
          <View
            style={[
              styles.footerWrap,
              { paddingBottom: Math.max(insets.bottom, spacing.md) },
            ]}
          >
            {footer}
          </View>
        </BottomSheetFooter>
      ) : null,
    [footer, insets.bottom]
  );

  if (Platform.OS === 'web') {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.webRoot}>
          <Pressable style={styles.webBackdrop} onPress={onClose} />
          <Animated.View
            entering={
              reducedMotion ? undefined : SlideInDown.duration(220)
            }
            style={styles.webSheet}
          >
            <View style={styles.webHandleWrap}>
              <View style={styles.handle} />
            </View>
            {header ? <View style={styles.headerWrap}>{header}</View> : null}
            <ScrollView
              style={styles.webScroll}
              contentContainerStyle={[
                styles.scrollContent,
                footer ? styles.scrollWithFooter : null,
                contentContainerStyle,
              ]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            {footer ? (
              <View
                style={[
                  styles.footerWrap,
                  { paddingBottom: Math.max(insets.bottom, spacing.md) },
                ]}
              >
                {footer}
              </View>
            ) : null}
          </Animated.View>
        </View>
      </Modal>
    );
  }

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose
      enableDismissOnClose
      stackBehavior="replace"
      onDismiss={handleNativeDismiss}
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
      keyboardBehavior="extend"
      keyboardBlurBehavior="restore"
    >
      {header ? <View style={styles.headerWrap}>{header}</View> : null}
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, spacing.xl) + (footer ? 88 : 0),
          },
          contentContainerStyle,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </BottomSheetScrollView>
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
    height: 4,
    borderRadius: radius.full,
  },
  headerWrap: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  scrollWithFooter: {
    paddingBottom: 100,
  },
  footerWrap: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  webRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  webBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  webSheet: {
    maxHeight: '86%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  webHandleWrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  webScroll: {
    maxHeight: 540,
  },
});

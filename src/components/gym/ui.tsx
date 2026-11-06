import type { ReactNode } from 'react';
import {
  ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, View, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWorkouts } from '@/hooks/use-workouts';

export const palette = {
  background: '#F5F4F0', paper: '#FFFFFF', ink: '#172C2A', muted: '#657571',
  line: '#DFE5DF', accent: '#206B52', accentSoft: '#E4EFE7', lime: '#DDF394',
  danger: '#A63D38', dangerSoft: '#FAECEA', input: '#F2F5F1',
};

export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <SafeAreaView style={ui.screen}>
      <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={ui.page}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          {children}
        </ScrollView>
        {footer && <View style={ui.footer}>{footer}</View>}
      </KeyboardAvoidingView>
      <SaveIndicator />
    </SafeAreaView>
  );
}

export function ActionButton({
  label, onPress, secondary = false, danger = false, disabled = false, style,
}: {
  label: string; onPress: () => void; secondary?: boolean; danger?: boolean;
  disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { Keyboard.dismiss(); onPress(); }}
      style={({ pressed }) => [ui.button, secondary && ui.secondaryButton,
        danger && ui.dangerButton, pressed && ui.pressed, disabled && ui.disabled, style]}>
      <Text style={[ui.buttonText, secondary && ui.secondaryButtonText, danger && ui.dangerText]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function BackButton({ onPress, label = 'Назад' }: { onPress: () => void; label?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={ui.backButton}>
      <Text style={ui.backText}>‹  {label}</Text>
    </Pressable>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <View style={ui.tag}><Text style={ui.tagText}>{children}</Text></View>;
}

export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={ui.stat}>
      <Text style={ui.statValue}>{value}</Text>
      <Text style={ui.statLabel}>{label}</Text>
    </View>
  );
}

export function SaveIndicator() {
  const { saveStatus, retrySave } = useWorkouts();
  if (saveStatus === 'error') {
    return (
      <Pressable onPress={retrySave} accessibilityRole="button" style={ui.saveError}>
        <Text style={ui.dangerText}>Не удалось сохранить. Нажми, чтобы повторить.</Text>
      </Pressable>
    );
  }
  return (
    <View style={ui.saveIndicator}>
      {saveStatus === 'saving' ? <ActivityIndicator size="small" color={palette.muted} /> :
        <View style={ui.saveDot} />}
      <Text style={ui.saveText}>{saveStatus === 'saving' ? 'Сохраняем…' : 'Сохранено на устройстве'}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  flex: { flex: 1 },
  page: { padding: 22, paddingBottom: 30, gap: 24, width: '100%', maxWidth: 700, alignSelf: 'center', flexGrow: 1 },
  footer: { paddingHorizontal: 22, paddingVertical: 12, borderTopWidth: 1, borderTopColor: palette.line,
    backgroundColor: palette.background, width: '100%', maxWidth: 700, alignSelf: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  card: { backgroundColor: palette.paper, padding: 20, borderRadius: 22, gap: 14, borderWidth: 1, borderColor: palette.line },
  eyebrow: { color: palette.accent, fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -1 },
  sectionTitle: { color: palette.ink, fontSize: 21, fontWeight: '700', letterSpacing: -0.4 },
  body: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  small: { color: palette.muted, fontSize: 12, lineHeight: 18 },
  strong: { color: palette.ink, fontSize: 16, fontWeight: '700' },
  button: { minHeight: 54, borderRadius: 16, backgroundColor: palette.accent,
    paddingHorizontal: 18, paddingVertical: 15, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: palette.paper, fontWeight: '700', fontSize: 16, textAlign: 'center' },
  secondaryButton: { backgroundColor: palette.accentSoft },
  secondaryButtonText: { color: palette.accent },
  dangerButton: { backgroundColor: palette.dangerSoft },
  dangerText: { color: palette.danger, fontSize: 14, textAlign: 'center', fontWeight: '600' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  backButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingRight: 16 },
  backText: { color: palette.accent, fontSize: 16, fontWeight: '600' },
  tag: { alignSelf: 'flex-start', backgroundColor: palette.accentSoft, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5 },
  tagText: { color: palette.accent, fontSize: 11, fontWeight: '700' },
  stat: { flex: 1, gap: 5 },
  statValue: { color: palette.ink, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { color: palette.muted, fontSize: 12 },
  input: { minHeight: 50, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.input,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: palette.ink },
  empty: { alignItems: 'center', paddingVertical: 30, paddingHorizontal: 12, gap: 10 },
  emptyMark: { width: 64, height: 64, borderRadius: 22, backgroundColor: palette.accentSoft,
    color: palette.accent, textAlign: 'center', lineHeight: 64, fontSize: 30, overflow: 'hidden', marginBottom: 6 },
  centered: { textAlign: 'center' },
  saveIndicator: { flexDirection: 'row', minHeight: 30, paddingHorizontal: 16, justifyContent: 'center',
    alignItems: 'center', gap: 6, paddingBottom: 4 },
  saveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: palette.accent },
  saveText: { color: palette.muted, fontSize: 10 },
  saveError: { backgroundColor: palette.dangerSoft, padding: 12, minHeight: 44 },
});

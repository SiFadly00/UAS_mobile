import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACE, TYPO } from './styles/tokens';

type PasswordProps = Omit<TextInputProps, 'secureTextEntry'>;

export function Password(props: PasswordProps) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.passwordWrap}>
      <TextInput
        {...props}
        secureTextEntry={!visible}
        autoCapitalize="none"
        style={[styles.input, styles.passwordInput, props.style]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        onPress={() => setVisible((value) => !value)}
        style={styles.eyeButton}
      >
        <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={COLORS.muted} />
      </Pressable>
    </View>
  );
}

export function FormField({
  label,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={COLORS.muted}
        style={[styles.input, props.multiline && styles.multiline, props.style]}
      />
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.buttonPrimary : variant === 'danger' ? styles.buttonDanger : styles.buttonSecondary,
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator color={isPrimary || variant === 'danger' ? '#fff' : COLORS.accent} /> : (
        <Text style={[styles.buttonText, !isPrimary && variant !== 'danger' && styles.buttonTextSecondary]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function CategoryChips({
  selected,
  onSelect,
  categories,
  horizontal = false,
}: {
  selected: string;
  onSelect: (category: string) => void;
  categories: readonly string[];
  horizontal?: boolean;
}) {
  const chips = (
    <>
      {categories.map((category) => (
        <Pressable
          key={category}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === category }}
          onPress={() => onSelect(category)}
          style={[styles.chip, selected === category && styles.chipSelected]}
        >
          <Text style={[styles.chipText, selected === category && styles.chipTextSelected]}>{category}</Text>
        </Pressable>
      ))}
    </>
  );
  if (horizontal) {
    return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>{chips}</ScrollView>;
  }
  return <View style={styles.chipRow}>{chips}</View>;
}

export function CategorySelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((state) => !state)}
        style={[styles.input, styles.spread, { flexDirection: 'row', alignItems: 'center' }]}
      >
        <Text style={{ color: COLORS.text, fontSize: 12 }}>{value}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={15} color={COLORS.muted} />
      </Pressable>
      {open && (
        <View style={styles.selectOptions}>
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
              style={[styles.selectOption, option === value && { backgroundColor: COLORS.accentSoft }]}
            >
              <Text style={{ color: COLORS.text, fontSize: 12 }}>{option}</Text>
              {option === value && <Ionicons name="checkmark" size={14} color={COLORS.accent} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export function ErrorNotice({ message }: { message?: string | null }) {
  if (!message) return null;
  return <Text accessibilityRole="alert" style={styles.error}>{message}</Text>;
}

export function BrandMark() {
  return (
    <View style={styles.brandRow}>
      <View style={styles.brandIcon}>
        <Image
          accessibilityLabel="Logo Daily Cooking"
          source={require('../assets/images/chef-logo.png')}
          resizeMode="contain"
          style={{ width: 30, height: 30, borderRadius: 8 }}
        />
      </View>
      <Text style={styles.brandName}>Daily Cooking</Text>
    </View>
  );
}

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.screenHeader}>
      <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={onBack} style={styles.headerIconButton}>
        <Ionicons name="arrow-back" size={19} color={COLORS.text} />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Hapus resep',
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={styles.confirmSheet}>
          <View style={styles.spread}>
            <View style={styles.deleteIcon}>
              <Ionicons name="trash-outline" size={18} color={COLORS.accent} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onCancel} style={styles.headerIconButton}>
              <Ionicons name="close" size={18} color={COLORS.muted} />
            </Pressable>
          </View>
          <Text style={[styles.title, styles.serif]}>{title}</Text>
          <Text style={styles.subtitle}>{message}</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Batal" variant="secondary" onPress={onCancel} />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton title={confirmLabel} onPress={onConfirm} variant="primary" />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.background },
  pageContent: { padding: 20, paddingBottom: SPACE.xl, gap: SPACE.m, width: '100%', maxWidth: 520, alignSelf: 'center' },
  authContent: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 18, width: '100%', maxWidth: 480, alignSelf: 'center' },
  heading: { color: COLORS.text, fontSize: TYPO.h1, fontFamily: 'serif', fontWeight: '400', lineHeight: 36 },
  title: { color: COLORS.text, fontSize: TYPO.title, fontFamily: 'serif', fontWeight: '400' },
  serif: { fontFamily: 'serif' },
  subtitle: { color: COLORS.muted, fontSize: 12, lineHeight: 19 },
  body: { color: COLORS.text, fontSize: TYPO.body, lineHeight: 21 },
  caption: { color: COLORS.muted, fontSize: TYPO.caption },
  eyebrow: { color: COLORS.accent, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  field: { gap: 6 },
  label: { color: COLORS.text, fontWeight: '600', fontSize: 10 },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: 12,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 },
  passwordWrap: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 52 },
  eyeButton: { position: 'absolute', right: SPACE.s, padding: SPACE.s },
  button: {
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.m,
  },
  buttonPrimary: { backgroundColor: COLORS.accent },
  buttonSecondary: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  buttonDanger: { backgroundColor: COLORS.danger },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.surface, fontWeight: '700', fontSize: 12 },
  buttonTextSecondary: { color: COLORS.accent },
  pressed: { opacity: 0.8 },
  error: {
    color: COLORS.danger,
    backgroundColor: '#FEF2F2',
    borderRadius: RADIUS.badge,
    padding: SPACE.s,
    lineHeight: 20,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  chipScroll: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s, paddingRight: SPACE.m },
  chip: {
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3EBDD',
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  chipSelected: { backgroundColor: COLORS.accent },
  chipText: { color: COLORS.text, fontSize: 10 },
  chipTextSelected: { color: COLORS.surface, fontWeight: '700' },
  selectOptions: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, backgroundColor: COLORS.surface, overflow: 'hidden' },
  selectOption: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACE.s },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
  },
  empty: { alignItems: 'center', padding: SPACE.xl, gap: SPACE.s },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' },
  brandName: { color: COLORS.text, fontFamily: 'serif', fontSize: 17 },
  screenHeader: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerIconButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F2EADC', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, color: COLORS.text, fontSize: 12, fontWeight: '700' },
  headerRight: { minWidth: 34, alignItems: 'flex-end' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(40, 30, 20, 0.45)', padding: 12 },
  confirmSheet: { backgroundColor: COLORS.background, borderRadius: 20, padding: 18, gap: 12, width: '100%', maxWidth: 480, alignSelf: 'center' },
  deleteIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border, paddingHorizontal: 20, paddingTop: 7 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 5, borderRadius: 10, gap: 2 },
  tabItemActive: { backgroundColor: COLORS.accentSoft },
  tabLabel: { fontSize: 9, color: COLORS.muted },
  tabLabelActive: { color: COLORS.accent, fontWeight: '700' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center' },
  profileSummary: { padding: 15, backgroundColor: COLORS.accentSoft, borderRadius: RADIUS.card, gap: 12 },
  statBox: { flex: 1, padding: 11, backgroundColor: COLORS.surface, borderRadius: 10, gap: 3 },
  recipeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 8, gap: 10 },
  iconCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#F3EBDD', alignItems: 'center', justifyContent: 'center' },
});

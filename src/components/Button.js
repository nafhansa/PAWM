import { ActivityIndicator, Pressable, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';

// variant: 'primary' (nila), 'outline' (garis tepi), 'danger' (merah bata), atau 'ghost' (teks saja)
// loading: tombol dikunci dan menampilkan putaran selama permintaan ke server berjalan
export default function Button({
  title, onPress, variant = 'primary', disabled = false, loading = false,
}) {
  const outline = variant === 'outline';
  const ghost = variant === 'ghost';
  const danger = variant === 'danger';
  const locked = disabled || loading;
  const textColor = outline || ghost ? COLORS.primary : COLORS.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={locked}
      style={({ pressed }) => [
        styles.base,
        outline ? styles.outline : ghost ? styles.ghost : danger ? styles.danger : styles.primary,
        pressed && styles.pressed,
        locked && styles.dim,
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 50, paddingHorizontal: 20, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: COLORS.primary },
  outline: { borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: COLORS.card },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: COLORS.danger },
  pressed: { transform: [{ scale: 0.98 }] },
  dim: { opacity: 0.5 },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
});

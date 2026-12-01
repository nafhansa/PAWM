import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import Button from './Button';

// Satu komponen untuk tiga keadaan layar: memuat, gagal, dan kosong.
export function Loading({ text = 'Memuat...' }) {
  return (
    <View style={styles.box}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

// secondary: tombol cadangan opsional, misalnya "Pakai data contoh"
export function ErrorState({ message, onRetry, secondary }) {
  return (
    <View style={styles.box}>
      <Ionicons name="cloud-offline-outline" size={44} color={COLORS.accent} />
      <Text style={styles.title}>Gagal memuat</Text>
      <Text style={styles.text}>{message}</Text>
      {onRetry ? (
        <View style={styles.action}>
          <Button title="Coba lagi" onPress={onRetry} />
        </View>
      ) : null}
      {secondary ? (
        <View style={styles.actionSmall}>
          <Button title={secondary.title} variant="ghost" onPress={secondary.onPress} />
        </View>
      ) : null}
    </View>
  );
}

export function EmptyState({ icon = 'leaf-outline', title, text, action }) {
  return (
    <View style={styles.box}>
      <Ionicons name={icon} size={44} color={COLORS.prada} />
      <Text style={styles.title}>{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
      {action ? (
        <View style={styles.action}>
          <Button title={action.title} onPress={action.onPress} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 28 },
  title: { marginTop: 12, fontSize: 17, fontWeight: '700', color: COLORS.text },
  text: { marginTop: 6, textAlign: 'center', color: COLORS.muted, lineHeight: 20 },
  action: { marginTop: 18, alignSelf: 'stretch' },
  actionSmall: { marginTop: 4, alignSelf: 'stretch' },
});

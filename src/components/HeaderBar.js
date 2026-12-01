import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../theme/colors';
import Tumpal from './Tumpal';

// right: elemen opsional di sisi kanan (misalnya tombol keluar)
export default function HeaderBar({ title, subtitle, onBack, right }) {
  const insets = useSafeAreaInsets(); // jarak aman dari notch
  return (
    <View>
      <View style={[styles.bar, { paddingTop: insets.top + 12 }]}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </Pressable>
        ) : null}
        <View style={styles.texts}>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
        </View>
        {right}
      </View>
      <Tumpal color={COLORS.accent} background={COLORS.primaryDeep} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primaryDeep,
    paddingHorizontal: 16, paddingBottom: 12 },
  back: { marginRight: 12, padding: 4, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)' },
  texts: { flex: 1 },
  title: { ...FONTS.display, color: COLORS.white, fontSize: 21 },
  sub: { color: COLORS.headerSub, fontSize: 12, letterSpacing: 0.4, marginBottom: 2 },
});

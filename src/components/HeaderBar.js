import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../theme/colors';
import Gradient from './Gradient';
import Icon from './Icon';
import Tumpal from './Tumpal';

// right: elemen opsional di sisi kanan (misalnya tombol keluar)
export default function HeaderBar({ title, subtitle, onBack, right }) {
  const insets = useSafeAreaInsets(); // jarak aman dari notch
  return (
    <View>
      <Gradient variant="header" style={[styles.bar, { paddingTop: insets.top + 12 }]}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10} style={styles.back} accessibilityLabel="Kembali">
            <Icon name="kembali" size="lg" color={COLORS.white} />
          </Pressable>
        ) : null}
        <View style={styles.texts}>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
        </View>
        {right}
      </Gradient>
      <Tumpal color={COLORS.prada} background={COLORS.primaryDeep} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 14 },
  back: {
    width: 36, height: 36, marginRight: 12, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  texts: { flex: 1 },
  title: { ...FONTS.display, color: COLORS.white, fontSize: 21 },
  sub: { color: COLORS.headerSub, fontSize: 12, letterSpacing: 0.3, marginBottom: 2 },
});

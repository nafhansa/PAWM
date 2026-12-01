import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { COLORS } from '../theme/colors';

// Pinggiran tumpal: deret segitiga yang biasa ada di ujung kain batik dan songket.
// Dibuat dari border View, jadi tidak perlu gambar atau SVG.
const SIZE = 7;

export default function Tumpal({ color = COLORS.accent, background = COLORS.primaryDeep }) {
  const { width } = useWindowDimensions();
  const count = Math.ceil(width / (SIZE * 2)) + 1;
  return (
    <View style={[styles.row, { backgroundColor: background }]}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.triangle, { borderBottomColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', height: SIZE, overflow: 'hidden' },
  triangle: {
    width: 0, height: 0,
    borderLeftWidth: SIZE, borderRightWidth: SIZE, borderBottomWidth: SIZE,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
});

import { StyleSheet, View } from 'react-native';
import { COLORS } from '../theme/colors';

// Tanda Veriqu: empat kelopak kawung yang disusun miring 45 derajat dengan titik di tengah.
export default function Kawung({ size = 64, color = COLORS.primary, dot = COLORS.prada }) {
  const petal = size * 0.42;
  const petalStyle = {
    width: petal, height: petal, borderRadius: petal / 2,
    borderTopLeftRadius: petal * 0.12, borderBottomRightRadius: petal * 0.12,
    backgroundColor: color,
  };
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View style={styles.grid}>
        <View style={[petalStyle, styles.tl]} />
        <View style={[petalStyle, styles.tr, { transform: [{ rotate: '90deg' }] }]} />
      </View>
      <View style={styles.grid}>
        <View style={[petalStyle, styles.bl, { transform: [{ rotate: '-90deg' }] }]} />
        <View style={[petalStyle, { transform: [{ rotate: '180deg' }] }]} />
      </View>
      <View
        style={[
          styles.dot,
          { width: size * 0.14, height: size * 0.14, borderRadius: size, backgroundColor: dot },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }] },
  grid: { flexDirection: 'row' },
  tl: { marginRight: 3, marginBottom: 3 },
  tr: { marginBottom: 3 },
  bl: { marginRight: 3 },
  dot: { position: 'absolute' },
});

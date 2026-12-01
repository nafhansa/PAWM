import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';

// Menampilkan 5 bintang. Bintang ke-i menyala jika i <= nilai rating (dibulatkan).
// compact: satu bintang plus angka, untuk kartu yang sempit.
export default function Rating({ value = 0, compact = false }) {
  if (compact) {
    return (
      <View style={styles.row}>
        <Text style={styles.penuh}>★</Text>
        <Text style={styles.angka}>{Number(value).toFixed(1)}</Text>
      </View>
    );
  }
  const bintang = [];
  for (let i = 1; i <= 5; i++) {
    const menyala = i <= Math.round(value);
    bintang.push(
      <Text key={i} style={menyala ? styles.penuh : styles.kosong}>★</Text>
    );
  }
  return (
    <View style={styles.row}>
      {bintang}
      <Text style={styles.angka}>{Number(value).toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  penuh: { color: COLORS.star, fontSize: 14 },
  kosong: { color: COLORS.border, fontSize: 14 },
  angka: { marginLeft: 4, fontSize: 12, color: COLORS.muted },
});

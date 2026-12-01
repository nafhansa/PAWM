import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { categoryStyle } from '../utils/format';
import Kawung from './Kawung';

// Gambar menu. Bila menu belum punya foto, tampilkan ilustrasi: latar warna kategori,
// motif kawung samar di sudut, dan ikon kategori di tengah. Tidak memakai foto acak
// supaya gambar tidak menyesatkan.
export default function MenuArt({ image, category, rounded = 0, iconSize = 44 }) {
  if (image) {
    return <Image source={{ uri: image }} style={[styles.fill, { borderRadius: rounded }]} />;
  }
  const { icon, tint } = categoryStyle(category);
  return (
    <View style={[styles.fill, styles.art, { backgroundColor: tint, borderRadius: rounded }]}>
      <View style={styles.motifA}>
        <Kawung size={iconSize * 1.6} color="rgba(255,255,255,0.09)" dot="rgba(255,255,255,0.12)" />
      </View>
      <View style={styles.motifB}>
        <Kawung size={iconSize * 1.1} color="rgba(255,255,255,0.07)" dot="rgba(255,255,255,0.1)" />
      </View>
      <View style={styles.badge}>
        <MaterialCommunityIcons name={icon} size={iconSize} color="#F7F1E6" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  art: { alignItems: 'center', justifyContent: 'center' },
  motifA: { position: 'absolute', right: -14, top: -14 },
  motifB: { position: 'absolute', left: -10, bottom: -10 },
  badge: {
    padding: 14, borderRadius: 999, borderWidth: 1.5,
    borderColor: 'rgba(247,241,230,0.45)',
  },
});

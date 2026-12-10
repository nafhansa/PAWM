import { Image, StyleSheet, View } from 'react-native';
import { categoryStyle } from '../utils/format';
import Gradient from './Gradient';
import Icon from './Icon';
import Kawung from './Kawung';

// Gambar menu atau kafe. Bila ada foto, tampilkan foto. Bila belum ada gambar,
// tampilkan gradasi warna kategori dengan motif kawung samar dan ikon kategori di tengah.
export default function MenuArt({
  image, category, rounded = 0, iconSize = 44, ratio = 1,
}) {
  // ratio 0 atau kosong: gambar mengisi tinggi wadahnya (dipakai di hero).
  const box = ratio ? { aspectRatio: ratio } : { height: '100%' };
  if (image) {
    return (
      <View style={[styles.fill, box, { borderRadius: rounded }]}>
        <Image source={{ uri: image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      </View>
    );
  }
  const { icon, tint, ink = '#FFFFFF' } = categoryStyle(category);
  return (
    <Gradient
      colors={tint}
      style={[styles.fill, styles.art, box, { borderRadius: rounded }]}>
      <View style={styles.motifA}>
        <Kawung size={iconSize * 1.6} color="rgba(255,255,255,0.10)" dot="rgba(224,222,80,0.35)" />
      </View>
      <View style={styles.motifB}>
        <Kawung size={iconSize * 1.1} color="rgba(255,255,255,0.08)" dot="rgba(255,255,255,0.12)" />
      </View>
      <View style={[styles.badge, { padding: Math.round(iconSize * 0.32) }]}>
        <Icon name={icon} size={iconSize} color={ink} />
      </View>
    </Gradient>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', overflow: 'hidden', backgroundColor: '#E9EFF8' },
  art: { alignItems: 'center', justifyContent: 'center' },
  motifA: { position: 'absolute', right: -14, top: -14 },
  motifB: { position: 'absolute', left: -10, bottom: -10 },
  badge: {
    padding: 14, borderRadius: 999, borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
});

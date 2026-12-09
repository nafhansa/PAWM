import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import MenuArt from './MenuArt';
import { COLORS, FONTS } from '../theme/colors';
import { formatHours } from '../utils/hours';

// Label fasilitas yang ditampilkan bila tercatat di OpenStreetMap.
export function facilities(cafe) {
  return [
    cafe.wifi && { icon: 'wifi', label: 'WiFi' },
    cafe.outdoor && { icon: 'luar', label: 'Area luar' },
    cafe.takeaway && { icon: 'bawa', label: 'Bawa pulang' },
    cafe.halal && { icon: 'halal', label: 'Halal' },
  ].filter(Boolean);
}

export default function CafeRow({ cafe, onPress }) {
  const hours = formatHours(cafe.openingHours);
  const tags = facilities(cafe);
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.thumb}>
        <MenuArt image={cafe.image} category="kopi" iconSize={20} label={false} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{cafe.name}</Text>
        {cafe.wifi ? <Text style={styles.work}>Cocok untuk kerja</Text> : null}
        <Text style={styles.address} numberOfLines={1}>
          {cafe.address || cafe.area}
        </Text>
        {hours.length ? (
          <View style={styles.hours}>
            <Icon name="jam" size="xs" color={COLORS.muted} />
            <Text style={styles.hoursText} numberOfLines={1}>{hours[0]}</Text>
          </View>
        ) : null}
        {tags.length ? (
          <View style={styles.tags}>
            {tags.map((t) => (
              <View key={t.label} style={styles.tag}>
                <Icon name={t.icon} size="xs" color={COLORS.accent} />
                <Text style={styles.tagText}>{t.label}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <Icon name="lanjut" size="md" color={COLORS.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  pressed: { opacity: 0.85 },
  thumb: { width: 64, height: 64, borderRadius: 12, overflow: 'hidden' },
  body: { flex: 1 },
  name: { ...FONTS.display, fontSize: 16, color: COLORS.text },
  work: { marginTop: 2, fontSize: 12, fontWeight: '700', color: COLORS.success },
  address: { marginTop: 2, color: COLORS.muted, fontSize: 13 },
  hours: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  hoursText: { flex: 1, color: COLORS.muted, fontSize: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.accentSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3,
  },
  tagText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../theme/colors';
import { formatHours } from '../utils/hours';

// Label fasilitas yang ditampilkan bila tercatat di OpenStreetMap.
export function facilities(cafe) {
  return [
    cafe.wifi && { icon: 'wifi', label: 'WiFi' },
    cafe.outdoor && { icon: 'sunny-outline', label: 'Area luar' },
    cafe.takeaway && { icon: 'bag-handle-outline', label: 'Bawa pulang' },
    cafe.halal && { icon: 'checkmark-circle-outline', label: 'Halal' },
  ].filter(Boolean);
}

export default function CafeRow({ cafe, onPress }) {
  const hours = formatHours(cafe.openingHours);
  const tags = facilities(cafe);
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.pin}>
        <Ionicons name="cafe" size={20} color={COLORS.accent} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{cafe.name}</Text>
        <Text style={styles.address} numberOfLines={1}>
          {cafe.address || cafe.area}
        </Text>
        {hours.length ? (
          <View style={styles.hours}>
            <Ionicons name="time-outline" size={13} color={COLORS.muted} />
            <Text style={styles.hoursText} numberOfLines={1}>{hours[0]}</Text>
          </View>
        ) : null}
        {tags.length ? (
          <View style={styles.tags}>
            {tags.map((t) => (
              <View key={t.label} style={styles.tag}>
                <Ionicons name={t.icon} size={12} color={COLORS.primary} />
                <Text style={styles.tagText}>{t.label}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.border} />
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
  pin: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
  },
  body: { flex: 1 },
  name: { ...FONTS.display, fontSize: 16, color: COLORS.text },
  address: { marginTop: 2, color: COLORS.muted, fontSize: 13 },
  hours: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  hoursText: { flex: 1, color: COLORS.muted, fontSize: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.chip, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3,
  },
  tagText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
});

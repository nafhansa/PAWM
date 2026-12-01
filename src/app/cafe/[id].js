import { useCallback } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../theme/colors';
import * as Api from '../../services/ApiService';
import { formatCuisine, formatHours } from '../../utils/hours';
import { useRequest } from '../../hooks/useRequest';
import HeaderBar from '../../components/HeaderBar';
import Button from '../../components/Button';
import Kawung from '../../components/Kawung';
import { facilities } from '../../components/CafeRow';
import { ErrorState, Loading } from '../../components/StateView';

function Info({ icon, children }) {
  return (
    <View style={styles.info}>
      <Ionicons name={icon} size={18} color={COLORS.accent} />
      <View style={styles.infoBody}>{children}</View>
    </View>
  );
}

export default function CafeDetail() {
  const { id } = useLocalSearchParams();
  const fetcher = useCallback(() => Api.getCafe(id), [id]);
  const req = useRequest(fetcher);
  const cafe = req.data;

  if (req.status !== 'ready' || !cafe) {
    return (
      <View style={styles.container}>
        <HeaderBar title="Kafe" onBack={() => router.back()} />
        {req.status === 'error' ? <ErrorState message={req.error?.message} onRetry={req.reload} /> : <Loading />}
      </View>
    );
  }

  const hours = formatHours(cafe.openingHours);
  const tags = facilities(cafe);
  const osmMap = `https://www.openstreetmap.org/?mlat=${cafe.lat}&mlon=${cafe.lon}#map=18/${cafe.lat}/${cafe.lon}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${cafe.lat},${cafe.lon}`;

  return (
    <View style={styles.container}>
      <HeaderBar title={cafe.name} subtitle={cafe.area} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hero}>
          <View style={styles.heroArt}>
            <Kawung size={96} color="rgba(241,227,208,0.18)" dot={COLORS.prada} />
          </View>
          <Text style={styles.heroName}>{cafe.name}</Text>
          <Text style={styles.heroArea}>{cafe.area}, Kota Bandung</Text>
        </View>

        <View style={styles.card}>
          <Info icon="location-outline">
            <Text style={styles.label}>Alamat</Text>
            <Text style={styles.value}>{cafe.address || 'Belum tercatat di OpenStreetMap'}</Text>
          </Info>
          <Info icon="time-outline">
            <Text style={styles.label}>Jam buka</Text>
            {hours.length ? (
              hours.map((h) => <Text key={h} style={styles.value}>{h}</Text>)
            ) : (
              <Text style={styles.value}>Belum tercatat</Text>
            )}
          </Info>
          {cafe.cuisine ? (
            <Info icon="restaurant-outline">
              <Text style={styles.label}>Sajian</Text>
              <Text style={styles.value}>{formatCuisine(cafe.cuisine)}</Text>
            </Info>
          ) : null}
          {tags.length ? (
            <Info icon="sparkles-outline">
              <Text style={styles.label}>Fasilitas</Text>
              <Text style={styles.value}>{tags.map((t) => t.label).join(' · ')}</Text>
            </Info>
          ) : null}
        </View>

        <Button title="Petunjuk arah" onPress={() => Linking.openURL(directions)} />
        <View style={styles.gap} />
        <Button title="Lihat di OpenStreetMap" variant="outline" onPress={() => Linking.openURL(osmMap)} />

        <Text style={styles.note}>
          Data dari kontributor OpenStreetMap dan bisa saja sudah berubah. Kalau ada yang salah, perbaiki langsung
          di openstreetmap.org/{cafe.osmRef}.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16, paddingBottom: 40 },
  hero: {
    backgroundColor: COLORS.primary, borderRadius: 20, padding: 20, minHeight: 130,
    justifyContent: 'flex-end', overflow: 'hidden',
  },
  heroArt: { position: 'absolute', right: -6, top: -6 },
  heroName: { ...FONTS.display, color: COLORS.white, fontSize: 24 },
  heroArea: { color: COLORS.headerSub, marginTop: 4 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginVertical: 16,
    borderWidth: 1, borderColor: COLORS.border, gap: 14,
  },
  info: { flexDirection: 'row', gap: 12 },
  infoBody: { flex: 1 },
  label: { fontSize: 12, color: COLORS.muted, fontWeight: '600', marginBottom: 2 },
  value: { color: COLORS.text, lineHeight: 21 },
  gap: { height: 10 },
  note: { marginTop: 18, fontSize: 12, color: COLORS.muted, lineHeight: 18 },
});

import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../theme/colors';
import * as Api from '../../services/ApiService';
import { useRequest } from '../../hooks/useRequest';
import HeaderBar from '../../components/HeaderBar';
import CustomInput from '../../components/CustomInput';
import CafeRow from '../../components/CafeRow';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loading } from '../../components/StateView';

// Kecamatan dengan kafe terbanyak di data OpenStreetMap Kota Bandung.
// Filter fasilitas ditaruh di depan karena itu yang paling dicari orang yang mau bekerja.
const FACILITY_CHIPS = [
  { key: 'wifi', label: 'WiFi', icon: 'wifi' },
  { key: 'outdoor', label: 'Area luar', icon: 'luar' },
];
// Coblong selalu jadi dasar: tidak ada pilihan "Semua area", dan menekan
// kecamatan yang sedang aktif mengembalikan daftar ke Coblong.
const HOME_AREA = 'Coblong';
const AREAS = ['Coblong', 'Bandung Wetan', 'Sumur Bandung', 'Lengkong', 'Sukajadi', 'Gedebage'];

export default function Cafes() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [area, setArea] = useState(HOME_AREA);
  const [facs, setFacs] = useState([]);
  const toggleFac = (k) => setFacs((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  // Halaman ke-2 dan seterusnya, dicatat bersama filter yang memintanya.
  const [more, setMore] = useState({ key: '', items: [], page: 1 });
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const key = `${query}|${area}|${facs.join(',')}`;
  const fetcher = useCallback(
    () => Api.getCafes({ search: query, area, facilities: facs }),
    [query, area, facs]
  );
  const req = useRequest(fetcher);
  const first = req.data;
  const extra = more.key === key ? more : { items: [], page: 1 };
  const cafes = first ? [...first.items, ...extra.items] : [];
  const hasMore = first ? extra.page < first.totalPages : false;

  const loadMore = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = await Api.getCafes({ search: query, area, facilities: facs, page: extra.page + 1 });
      setMore({ key, items: [...extra.items, ...next.items], page: next.page });
    } catch {
      // gagal memuat halaman berikutnya: biarkan, pengguna bisa menggulir lagi
    } finally {
      setLoadingMore(false);
    }
  };

  const header = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {FACILITY_CHIPS.map((f) => {
        const active = facs.includes(f.key);
        return (
          <Pressable key={f.key} onPress={() => toggleFac(f.key)} style={[styles.chip, styles.chipIcon, active && styles.chipActive]}>
            <Icon name={f.icon} size="sm" color={active ? COLORS.white : COLORS.accent} />
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
          </Pressable>
        );
      })}
      <View style={styles.divider} />
      {AREAS.map((a) => {
        const active = area === a;
        return (
          <Pressable key={a} onPress={() => setArea(active ? HOME_AREA : a)} style={[styles.chip, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{a}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  let body = null;
  if (req.status === 'loading' && !first) body = <Loading text="Mencari kafe..." />;
  else if (req.status === 'error' && !first)
    body = <ErrorState message={req.error?.message} onRetry={req.reload} />;

  return (
    <View style={styles.container}>
      <HeaderBar title={`Kafe di ${area}`} subtitle={first ? `${first.totalItems} kafe tercatat` : 'Direktori kafe'} />
      <View style={styles.search}>
        <CustomInput icon="cari" placeholder="Cari nama kafe..." value={search} onChangeText={setSearch} />
      </View>
      {body || (
        <FlatList
          data={cafes}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={req.refreshing} onRefresh={req.refresh} tintColor={COLORS.primary} />
          }
          renderItem={({ item }) => <CafeRow cafe={item} onPress={() => router.push(`/cafe/${item.id}`)} />}
          ListEmptyComponent={
            <EmptyState icon="kafe" title="Kafe tidak ditemukan" text="Coba nama lain atau pilih kecamatan lain." />
          }
          ListFooterComponent={
            <View style={styles.footer}>
              {loadingMore ? <ActivityIndicator color={COLORS.primary} /> : null}
              <Text style={styles.credit}>Data kafe © kontributor OpenStreetMap (ODbL)</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  search: { paddingHorizontal: 12, paddingTop: 14, marginBottom: -6 },
  list: { paddingHorizontal: 12, paddingBottom: 28 },
  chips: { paddingTop: 10, paddingBottom: 12 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: COLORS.card, marginRight: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  chipIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  divider: { width: 1, height: 20, backgroundColor: COLORS.border, marginRight: 8, alignSelf: 'center' },
  chipText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: COLORS.white },
  footer: { paddingVertical: 16, alignItems: 'center', gap: 10 },
  credit: { fontSize: 11, color: COLORS.muted },
});

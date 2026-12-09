import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Icon from '../../components/Icon';
import Gradient from '../../components/Gradient';
import { COLORS, FONTS } from '../../theme/colors';
import { SAMPLE_PRODUCTS } from '../../data/products';
import * as Api from '../../services/ApiService';
import { padGrid } from '../../utils/grid';
import { useColumns } from '../../hooks/useColumns';
import { useRequest } from '../../hooks/useRequest';
import { useAuth } from '../../context/AuthContext';
import HeaderBar from '../../components/HeaderBar';
import CustomInput from '../../components/CustomInput';
import Card from '../../components/Card';
import Kawung from '../../components/Kawung';
import { EmptyState, ErrorState, Loading } from '../../components/StateView';

const CATEGORIES = [
  { key: null, label: 'Semua' },
  { key: 'kopi', label: 'Kopi' },
  { key: 'non-kopi', label: 'Non-kopi' },
  { key: 'makanan', label: 'Makanan' },
  { key: 'camilan', label: 'Camilan' },
  { key: 'manis', label: 'Manis' },
];
const SORTS = [
  { key: 'asc', label: 'Termurah' },
  { key: 'desc', label: 'Termahal' },
];

// Versi lokal dari filter server, dipakai saat mode data contoh.
function filterSample({ search, sort, category }) {
  const q = search.trim().toLowerCase();
  const list = SAMPLE_PRODUCTS.filter(
    (p) => p.title.toLowerCase().includes(q) && (!category || p.category === category)
  );
  return sort ? list.sort((a, b) => (sort === 'asc' ? a.price - b.price : b.price - a.price)) : list;
}

function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function TrustBanner() {
  return (
    <Gradient variant="sky" style={styles.banner}>
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>Satu akun, satu suara</Text>
        <Text style={styles.bannerSub}>
          Tiap akun cuma bisa mengulas satu menu sekali, jadi rating di sini tidak bisa digandakan.
        </Text>
      </View>
      <View style={styles.bannerArt}>
        <Kawung size={70} color="rgba(255,255,255,0.92)" dot={COLORS.prada} />
      </View>
    </Gradient>
  );
}

export default function Home() {
  const { user } = useAuth();
  const columns = useColumns();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // search yang sudah "tenang" 400 ms
  const [sort, setSort] = useState(null);
  const [category, setCategory] = useState(null);
  const [sampleMode, setSampleMode] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Minimal 3 huruf baru dikirim ke server lewat searchProducts; kurang dari itu menampilkan daftar biasa.
  const fetcher = useCallback(
    () =>
      query.trim().length >= 3
        ? Api.searchProducts(query, { sort, category })
        : Api.getProducts({ sort, category }),
    [query, sort, category]
  );
  const req = useRequest(fetcher, !sampleMode);
  const error = req.error;

  // Mode data contoh tidak memanggil server; hasilnya dihitung langsung dari filter.
  const shown = sampleMode ? filterSample({ search: query, sort, category }) : req.data || [];
  const shownStatus = sampleMode ? 'ready' : req.status;

  const retry = () => {
    setSampleMode(false);
    req.reload();
  };

  const header = (
    <View>
      <TrustBanner />
      {sampleMode ? (
        <Pressable style={styles.sampleNote} onPress={retry}>
          <Icon name="info" size='sm' color={COLORS.accent} />
          <Text style={styles.sampleText}>
            Mode data contoh: server belum terhubung. Ketuk untuk mencoba lagi.
          </Text>
        </Pressable>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((c) => (
          <Chip
            key={c.label}
            label={c.label}
            active={category === c.key}
            onPress={() => setCategory(c.key)}
          />
        ))}
        <View style={styles.divider} />
        {SORTS.map((s) => (
          <Chip
            key={s.key}
            label={s.label}
            active={sort === s.key}
            onPress={() => setSort(sort === s.key ? null : s.key)}
          />
        ))}
      </ScrollView>
      <Text style={styles.count}>
        {`${shown.length} menu`}
      </Text>
    </View>
  );

  let body;
  if (shownStatus === 'loading') body = <Loading text="Mengambil katalog..." />;
  else if (shownStatus === 'error')
    body = (
      <ErrorState
        message={error?.message}
        onRetry={retry}
        secondary={
          error?.status === 0
            ? { title: 'Pakai data contoh dulu', onPress: () => setSampleMode(true) }
            : undefined
        }
      />
    );

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Veriqu"
        subtitle={user ? `Sugeng rawuh, ${user.name}` : 'Sugeng rawuh'}
        right={
          <Pressable
            style={styles.avatar}
            onPress={() => router.push(user ? '/profile' : '/login')}
            hitSlop={8}>
            {user ? (
              <Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text>
            ) : (
              <Icon name="orang" size='md' color={COLORS.white} />
            )}
          </Pressable>
        }
      />
      <View style={styles.search}>
        <CustomInput
          icon="cari"
          placeholder="Cari kopi susu, cireng, surabi..."
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>
      {body ? (
        <ScrollView>{body}</ScrollView>
      ) : (
        <FlatList
          key={columns} // jumlah kolom berubah -> FlatList wajib dibuat ulang
          data={padGrid(shown, columns)}
          keyExtractor={(item) => String(item.id)}
          numColumns={columns}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          refreshControl={
            <RefreshControl
              refreshing={req.refreshing}
              onRefresh={sampleMode ? undefined : req.refresh}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="cari"
              title="Tidak ketemu"
              text={`Belum ada menu yang cocok dengan "${query}".`}
            />
          }
          renderItem={({ item }) =>
            item.spacer ? (
              <View style={styles.spacer} />
            ) : (
              <Card product={item} onPress={() => router.push(`/product/${item.id}`)} />
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  search: { paddingHorizontal: 12, paddingTop: 14, marginBottom: -6 },
  list: { paddingHorizontal: 6, paddingBottom: 28 },
  spacer: { flex: 1, margin: 6 },
  avatar: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.prada,
  },
  avatarText: { color: COLORS.white, fontWeight: '700' },
  banner: {
    margin: 6, borderRadius: 18, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center', minHeight: 116,
  },
  bannerText: { flex: 1, padding: 16 },
  bannerTitle: { ...FONTS.display, color: COLORS.white, fontSize: 19 },
  bannerSub: { color: '#EAF4FC', fontSize: 13, marginTop: 6, lineHeight: 19 },
  bannerArt: { width: 96, alignItems: 'center', justifyContent: 'center', opacity: 0.95 },
  sampleNote: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 6, marginTop: 4,
    padding: 10, borderRadius: 12, backgroundColor: COLORS.accentSoft,
  },
  sampleText: { flex: 1, fontSize: 12, color: COLORS.accent },
  chips: { paddingHorizontal: 6, paddingTop: 10, alignItems: 'center' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: COLORS.card, marginRight: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: COLORS.white },
  divider: { width: 1, height: 20, backgroundColor: COLORS.border, marginRight: 8 },
  count: { marginHorizontal: 8, marginTop: 10, marginBottom: 2, color: COLORS.muted, fontSize: 12 },
});

import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Icon from '../../components/Icon';
import { COLORS, FONTS } from '../../theme/colors';
import { SAMPLE_PRODUCTS } from '../../data/products';
import * as Api from '../../services/ApiService';
import { categoryLabel, rupiah } from '../../utils/format';
import { validateReview } from '../../utils/validators';
import { useRequest } from '../../hooks/useRequest';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import HeaderBar from '../../components/HeaderBar';
import Rating from '../../components/Rating';
import MenuArt from '../../components/MenuArt';
import Button from '../../components/Button';
import CustomInput from '../../components/CustomInput';
import { ErrorState, Loading } from '../../components/StateView';

function StarPicker({ value, onChange }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange(n)} hitSlop={6}>
          <Icon
            name={n <= value ? 'bintang' : 'bintangKosong'}
            size={28}
            color={n <= value ? COLORS.star : COLORS.muted}
          />
        </Pressable>
      ))}
    </View>
  );
}

// Sebaran bintang seperti di toko daring: pembaca langsung melihat apakah
// nilai rata-rata ditopang banyak ulasan atau hanya satu dua.
function RatingBreakdown({ reviews }) {
  if (!reviews.length) return null;
  const counts = [5, 4, 3, 2, 1].map((n) => reviews.filter((r) => Math.round(r.rating) === n).length);
  const max = Math.max(...counts, 1);
  const avg = reviews.reduce((a, r) => a + Number(r.rating || 0), 0) / reviews.length;
  return (
    <View style={styles.breakdown}>
      <View style={styles.avgBox}>
        <Text style={styles.avgNum}>{avg.toFixed(1)}</Text>
        <Rating value={avg} compact />
        <Text style={styles.avgCount}>{reviews.length} ulasan</Text>
      </View>
      <View style={styles.bars}>
        {counts.map((c, i) => (
          <View key={i} style={styles.barRow}>
            <Text style={styles.barLabel}>{5 - i}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${(c / max) * 100}%` }]} />
            </View>
            <Text style={styles.barCount}>{c}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Resep bisa dilipat supaya halaman tidak terlalu panjang.
function Recipe({ recipe }) {
  const [open, setOpen] = useState(false);
  if (!recipe || !recipe.bahan) return null;
  return (
    <View style={styles.recipe}>
      <Pressable style={styles.recipeHead} onPress={() => setOpen((o) => !o)} hitSlop={6}>
        <Text style={styles.sectionTitle}>Resep ({recipe.porsi} porsi)</Text>
        <Text style={styles.recipeToggle}>{open ? 'Tutup' : 'Lihat'}</Text>
      </Pressable>
      {open ? (
        <>
          <Text style={styles.recipeLabel}>Bahan</Text>
          {recipe.bahan.map((b) => (
            <View key={b} style={styles.ingredient}>
              <View style={styles.dot} />
              <Text style={styles.line}>{b}</Text>
            </View>
          ))}
          <Text style={styles.recipeLabel}>Cara membuat</Text>
          {recipe.langkah.map((l, i) => (
            <View key={l} style={styles.step}>
              <Text style={styles.stepNo}>{i + 1}</Text>
              <Text style={styles.line}>{l}</Text>
            </View>
          ))}
          <Text style={styles.recipeNote}>Resep contoh dari tim Veriqu, bukan resep kafe tertentu.</Text>
        </>
      ) : null}
    </View>
  );
}

function Reviews({ productId }) {
  const { token, user } = useAuth();
  const [added, setAdded] = useState([]); // ulasan yang baru dikirim dari HP ini
  const [form, setForm] = useState({ rating: 0, comment: '' });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetcher = useCallback(() => Api.getReviews(token, productId), [token, productId]);
  const req = useRequest(fetcher, !!token);
  const { status } = req;
  const error = req.error?.message;
  const retry = req.reload;
  const reviews = [...added, ...(req.data || []).filter((r) => !added.some((a) => a.id === r.id))];

  if (!token) {
    return (
      <View style={styles.reviewBox}>
        <Text style={styles.sectionTitle}>Ulasan</Text>
        <Text style={styles.muted}>Masuk dulu untuk membaca dan menulis ulasan.</Text>
        <View style={styles.gap}>
          <Button title="Masuk" variant="outline" onPress={() => router.push('/login')} />
        </View>
      </View>
    );
  }

  const mine = reviews.find((r) => r.userId === user.id);
  const submit = async () => {
    const errs = validateReview(form);
    if (Object.keys(errs).length) {
      setFormError(Object.values(errs)[0]);
      return;
    }
    setSending(true);
    setFormError(null);
    try {
      const saved = await Api.addReview(token, productId, form);
      setAdded((prev) => [saved, ...prev]);
      setForm({ rating: 0, comment: '' });
    } catch (e) {
      setFormError(e.status === 400 ? 'Kamu sudah pernah mengulas produk ini.' : e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.reviewBox}>
      <Text style={styles.sectionTitle}>Ulasan ({reviews.length})</Text>
      {status === 'ready' ? <RatingBreakdown reviews={reviews} /> : null}
      {status === 'loading' ? <Loading text="Memuat ulasan..." /> : null}
      {status === 'error' ? <ErrorState message={error} onRetry={retry} /> : null}
      {status === 'ready' && !mine ? (
        <View style={styles.formCard}>
          <Text style={styles.formLabel}>Beri nilai</Text>
          <StarPicker value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
          <CustomInput
            placeholder="Ceritakan pengalamanmu (opsional)"
            multiline
            value={form.comment}
            onChangeText={(comment) => setForm((f) => ({ ...f, comment }))}
          />
          {formError ? <Text style={styles.error}>{formError}</Text> : null}
          <Button title="Kirim ulasan" onPress={submit} loading={sending} />
        </View>
      ) : null}
      {status === 'ready'
        ? reviews.map((r) => (
            <View key={r.id} style={styles.review}>
              <View style={styles.reviewHead}>
                <Rating value={r.rating} />
                {r.userId === user.id ? <Text style={styles.mineTag}>Ulasanmu</Text> : null}
              </View>
              {r.comment ? <Text style={styles.reviewText}>{r.comment}</Text> : null}
            </View>
          ))
        : null}
      {status === 'ready' && reviews.length === 0 ? (
        <Text style={styles.muted}>Belum ada ulasan. Jadilah yang pertama.</Text>
      ) : null}
    </View>
  );
}

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const isSample = String(id).startsWith('contoh-');
  const { isFavorite, toggleFavorite } = useFavorites();
  const [favBusy, setFavBusy] = useState(false);
  const [favError, setFavError] = useState(null);

  const fetcher = useCallback(() => Api.getProduct(id), [id]);
  const req = useRequest(fetcher, !isSample);
  const retry = req.reload;

  // Produk contoh diambil langsung dari data lokal tanpa memanggil server.
  const sample = isSample ? SAMPLE_PRODUCTS.find((x) => x.id === id) : null;
  const product = isSample ? sample : req.data;
  const status = isSample ? (sample ? 'ready' : 'error') : req.status;
  const error = isSample ? 'Produk tidak ditemukan' : req.error?.message;

  const onFavorite = async () => {
    setFavBusy(true);
    setFavError(null);
    try {
      const ok = await toggleFavorite(product.id);
      if (!ok) router.push('/login');
    } catch (e) {
      setFavError(e.message);
    } finally {
      setFavBusy(false);
    }
  };

  if (status !== 'ready') {
    return (
      <View style={styles.container}>
        <HeaderBar title="Detail produk" onBack={() => router.back()} />
        {status === 'loading' ? <Loading /> : <ErrorState message={error} onRetry={isSample ? undefined : retry} />}
      </View>
    );
  }

  const fav = isFavorite(product.id);
  return (
    <View style={styles.container}>
      <HeaderBar title={product.title} subtitle={categoryLabel(product.category)} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.detail}>
        <MenuArt image={product.image} category={product.category} rounded={18} iconSize={84} />
        <Text style={styles.title}>{product.title}</Text>
        <View style={styles.metaRow}>
          {product.rating ? <Rating value={product.rating} /> : <Text style={styles.muted}>Belum ada nilai</Text>}
          <Text style={styles.stock}>
            {product.stock > 0 ? `Stok: ${product.stock}` : 'Stok habis'}
          </Text>
        </View>
        <Text style={styles.price}>{rupiah(product.price)}</Text>
        {product.description ? <Text style={styles.desc}>{product.description}</Text> : null}
        <Recipe recipe={product.recipe} />

        <View style={styles.actions}>
          {isSample ? (
            <Text style={styles.muted}>Favorit dan ulasan aktif setelah server terhubung.</Text>
          ) : (
            <Button
              title={fav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              variant={fav ? 'outline' : 'primary'}
              onPress={onFavorite}
              loading={favBusy}
            />
          )}
          {favError ? <Text style={styles.error}>{favError}</Text> : null}
        </View>
        {isSample ? null : <Reviews productId={product.id} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  breakdown: {
    flexDirection: 'row', gap: 16, alignItems: 'center', marginVertical: 10, padding: 14,
    backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  avgBox: { alignItems: 'center', width: 84 },
  avgNum: { ...FONTS.display, fontSize: 32, color: COLORS.primary },
  avgCount: { marginTop: 2, fontSize: 12, color: COLORS.muted },
  bars: { flex: 1, gap: 4 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel: { width: 10, fontSize: 12, color: COLORS.muted, textAlign: 'right' },
  barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: COLORS.placeholder, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: COLORS.star },
  barCount: { width: 22, fontSize: 12, color: COLORS.muted, textAlign: 'right' },
  container: { flex: 1, backgroundColor: COLORS.background },
  detail: { padding: 16, paddingBottom: 40 },
  recipe: {
    marginTop: 20, backgroundColor: COLORS.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  recipeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recipeToggle: { color: COLORS.accent, fontWeight: '700' },
  recipeLabel: { marginTop: 14, marginBottom: 6, fontWeight: '700', color: COLORS.text },
  ingredient: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.prada, marginTop: 7 },
  step: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  stepNo: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.primary,
    color: COLORS.white, textAlign: 'center', lineHeight: 22, fontSize: 12, fontWeight: '700',
    overflow: 'hidden',
  },
  line: { flex: 1, color: COLORS.text, lineHeight: 21 },
  recipeNote: { marginTop: 8, fontSize: 12, color: COLORS.muted, fontStyle: 'italic' },
  title: { ...FONTS.display, marginTop: 18, fontSize: 24, color: COLORS.text },
  metaRow: { marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stock: { color: COLORS.success, fontWeight: '600', fontSize: 13 },
  price: { marginTop: 12, fontSize: 26, fontWeight: '800', color: COLORS.accent },
  desc: { marginTop: 14, fontSize: 15, lineHeight: 23, color: COLORS.text },
  actions: { marginTop: 22 },
  muted: { color: COLORS.muted, lineHeight: 20 },
  error: { marginTop: 8, marginBottom: 8, color: COLORS.danger, fontSize: 13 },
  gap: { marginTop: 12 },
  reviewBox: { marginTop: 28, paddingTop: 20, borderTopWidth: 1, borderTopColor: COLORS.border },
  sectionTitle: { ...FONTS.display, fontSize: 19, color: COLORS.text, marginBottom: 10 },
  formCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  formLabel: { fontWeight: '600', color: COLORS.text },
  starRow: { flexDirection: 'row', gap: 6, marginVertical: 10 },
  review: {
    backgroundColor: COLORS.card, borderRadius: 14, padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mineTag: {
    fontSize: 11, fontWeight: '700', color: COLORS.accent, backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: 'hidden',
  },
  reviewText: { marginTop: 6, color: COLORS.text, lineHeight: 20 },
});

import { Pressable, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Rating from './Rating';
import Icon from './Icon';
import { useFavorites } from '../context/FavoritesContext';
import MenuArt from './MenuArt';
import { COLORS } from '../theme/colors';
import { categoryLabel, rupiah } from '../utils/format';

export default function Card({ product, onPress }) {
  const { title, price, image, rating, category, stock } = product;
  const lowStock = typeof stock === 'number' && stock > 0 && stock <= 15;
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(product.id);
  // Simpan langsung dari kartu; bila belum masuk, arahkan ke halaman Masuk.
  const onHeart = async () => {
    try {
      const ok = await toggleFavorite(product.id);
      if (ok === false) router.push('/login');
    } catch {
      // gagal: tampilan sudah dikembalikan oleh FavoritesContext
    }
  };
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <View>
        <MenuArt image={image} category={category} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{categoryLabel(category)}</Text>
        </View>
        <Pressable
          onPress={onHeart}
          hitSlop={8}
          style={styles.heart}
          accessibilityLabel={fav ? 'Hapus dari favorit' : 'Simpan ke favorit'}>
          <Icon name={fav ? 'favoritAktif' : 'favorit'} size="md" color={fav ? COLORS.danger : COLORS.primary} />
        </Pressable>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.price}>{rupiah(price)}</Text>
        <View style={styles.meta}>
          {rating ? <Rating value={rating} compact /> : <View />}
          {stock === 0 ? (
            <Text style={styles.out}>Habis</Text>
          ) : lowStock ? (
            <Text style={styles.low}>Sisa {stock}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, margin: 6, backgroundColor: COLORS.card,
    borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: COLORS.shadow, shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
  },
  pressed: { opacity: 0.85 },
  badge: { position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.card, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  heart: {
    position: 'absolute', top: 6, right: 6, width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)',
  },
  body: { padding: 10 },
  title: { fontSize: 14, color: COLORS.text, minHeight: 36, lineHeight: 18 },
  price: { marginTop: 6, fontSize: 15, fontWeight: '800', color: COLORS.primary },
  meta: { marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  low: { fontSize: 11, color: COLORS.danger, fontWeight: '600' },
  out: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
});

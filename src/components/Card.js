import { Pressable, View, Text, StyleSheet } from 'react-native';
import Rating from './Rating';
import MenuArt from './MenuArt';
import { COLORS } from '../theme/colors';
import { categoryLabel, rupiah } from '../utils/format';

export default function Card({ product, onPress }) {
  const { title, price, image, rating, category, stock } = product;
  const lowStock = typeof stock === 'number' && stock > 0 && stock <= 15;
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <View>
        <MenuArt image={image} category={category} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{categoryLabel(category)}</Text>
        </View>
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
  },
  pressed: { opacity: 0.85 },
  badge: { position: 'absolute', top: 8, left: 8,
    backgroundColor: COLORS.card, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: COLORS.accent, fontSize: 11, fontWeight: '700' },
  body: { padding: 10 },
  title: { fontSize: 14, color: COLORS.text, minHeight: 36, lineHeight: 18 },
  price: { marginTop: 6, fontSize: 15, fontWeight: '800', color: COLORS.accent },
  meta: { marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  low: { fontSize: 11, color: COLORS.danger, fontWeight: '600' },
  out: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
});

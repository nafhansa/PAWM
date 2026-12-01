import { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../theme/colors';
import * as Api from '../../services/ApiService';
import { padGrid } from '../../utils/grid';
import { useColumns } from '../../hooks/useColumns';
import { useRequest } from '../../hooks/useRequest';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import HeaderBar from '../../components/HeaderBar';
import Card from '../../components/Card';
import { EmptyState, ErrorState, Loading } from '../../components/StateView';

export default function Favorites() {
  const { user } = useAuth();
  const { favorites, status: favStatus, error: favError, reload } = useFavorites();
  const columns = useColumns();
  // Daftar favorit hanya menyimpan id produk; detail produk diambil dari product-service.
  const ids = favorites.map((f) => f.productId).join(',');
  const fetcher = useCallback(() => Api.getProductsByIds(ids ? ids.split(',') : []), [ids]);
  const req = useRequest(fetcher, !!user && favStatus === 'ready');
  const items = req.data || [];

  let body = null;
  if (!user) {
    body = (
      <EmptyState
        icon="heart-outline"
        title="Favoritmu tersimpan di akun"
        text="Masuk supaya menu yang kamu simpan ikut pindah ke HP mana pun."
        action={{ title: 'Masuk', onPress: () => router.push('/login') }}
      />
    );
  } else if (favStatus === 'error') {
    body = <ErrorState message={favError} onRetry={reload} />;
  } else if (favStatus === 'loading' || req.status === 'loading') {
    body = <Loading text="Mengambil favorit..." />;
  } else if (req.status === 'error') {
    body = <ErrorState message={req.error?.message} onRetry={req.reload} />;
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Favorit"
        subtitle={user ? `${favorites.length} menu tersimpan` : 'Belum masuk'}
      />
      {body || (
        <FlatList
          key={columns}
          data={padGrid(items, columns)}
          keyExtractor={(item) => String(item.id)}
          numColumns={columns}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={req.refreshing}
              onRefresh={() => {
                reload();
                req.refresh();
              }}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="heart-outline"
              title="Belum ada favorit"
              text="Buka menu lalu ketuk Simpan ke favorit."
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
  list: { padding: 6, paddingBottom: 24 },
  spacer: { flex: 1, margin: 6 },
});

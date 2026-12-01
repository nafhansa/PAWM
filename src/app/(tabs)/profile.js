import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../theme/colors';
import { API_URL } from '../../services/ApiService';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import HeaderBar from '../../components/HeaderBar';
import Button from '../../components/Button';
import Kawung from '../../components/Kawung';

function Row({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={COLORS.accent} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

export default function Profile() {
  const { user, signOut } = useAuth();
  const { favorites } = useFavorites();

  return (
    <View style={styles.container}>
      <HeaderBar title="Profil" subtitle={user ? user.email : 'Belum masuk'} />
      <ScrollView contentContainerStyle={styles.body}>
        {user ? (
          <>
            <View style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text>
              </View>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>
            <View style={styles.list}>
              <Row icon="heart-outline" label="Favorit" value={`${favorites.length} menu`} />
              <Row icon="server-outline" label="Server" value={API_URL.replace(/^https?:\/\//, '')} />
            </View>
            <Button title="Keluar" variant="danger" onPress={signOut} />
          </>
        ) : (
          <View style={styles.card}>
            <Kawung size={56} />
            <Text style={styles.name}>Belum masuk</Text>
            <Text style={styles.email}>
              Akun dipakai untuk menyimpan favorit dan menulis ulasan. Katalog tetap bisa dibuka tanpa akun.
            </Text>
            <View style={styles.cta}>
              <Button title="Masuk" onPress={() => router.push('/login')} />
              <View style={styles.gap} />
              <Button title="Buat akun" variant="outline" onPress={() => router.push('/register')} />
            </View>
          </View>
        )}
        <View style={styles.gapLarge}>
          <Button title="Tentang aplikasi" variant="ghost" onPress={() => router.push('/about')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 20, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatar: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: COLORS.prada,
  },
  avatarText: { ...FONTS.display, color: COLORS.white, fontSize: 28 },
  name: { ...FONTS.display, marginTop: 14, fontSize: 21, color: COLORS.text },
  email: { marginTop: 4, color: COLORS.muted, textAlign: 'center', lineHeight: 20 },
  cta: { marginTop: 18, alignSelf: 'stretch' },
  gap: { height: 10 },
  gapLarge: { marginTop: 14 },
  list: {
    marginVertical: 16, backgroundColor: COLORS.card, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  rowLabel: { color: COLORS.text, fontWeight: '600' },
  rowValue: { flex: 1, textAlign: 'right', color: COLORS.muted },
});

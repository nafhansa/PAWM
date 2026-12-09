import { Stack, Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider, useFavorites } from '../context/FavoritesContext';

// Struktur navigasi Veriqu (Expo Router):
//   RootNavigator (Stack)
//   |- (tabs) -> TabsNavigator: Menu | Kafe | Rekomendasi | Favorit | Profil
//   |- product/[id] -> Detail menu, resep, dan ulasan
//   |- cafe/[id] -> Detail kafe (data OpenStreetMap)
//   |- login, register -> Masuk dan Daftar (dibuka sebagai modal)
//   |- about -> Tentang (dibuka dari Profil)
// File src/app/_layout.js dan src/app/(tabs)/_layout.js hanya meneruskan
// dua komponen ini supaya seluruh navigasi ada di satu berkas.

function tabIcon(name) {
  function TabIcon({ color, size, focused }) {
    return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />;
  }
  return TabIcon;
}
const ICONS = {
  home: tabIcon('restaurant'),
  heart: tabIcon('heart'),
  cafe: tabIcon('cafe'),
  rekomendasi: tabIcon('compass'),
  person: tabIcon('person-circle'),
};

export function TabsNavigator() {
  const { favorites } = useFavorites();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { backgroundColor: COLORS.card, borderTopColor: COLORS.border, height: 62, paddingTop: 6 },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        tabBarBadgeStyle: { backgroundColor: COLORS.prada, color: COLORS.text, fontWeight: '700' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Menu', tabBarIcon: ICONS.home }} />
      <Tabs.Screen name="cafes" options={{ title: 'Kafe', tabBarIcon: ICONS.cafe }} />
      <Tabs.Screen name="rekomendasi" options={{ title: 'Cocok', tabBarIcon: ICONS.rekomendasi }} />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorit',
          tabBarIcon: ICONS.heart,
          tabBarBadge: favorites.length || undefined, // angka di ikon tab
        }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ICONS.person }} />
    </Tabs>
  );
}

// Header bawaan dimatikan karena tiap halaman memakai HeaderBar sendiri.
// AuthProvider di luar FavoritesProvider, karena favorit butuh token login.
export function RootNavigator() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="product/[id]" />
          <Stack.Screen name="cafe/[id]" />
          <Stack.Screen name="login" options={{ presentation: 'modal' }} />
          <Stack.Screen name="register" options={{ presentation: 'modal' }} />
          <Stack.Screen name="about" />
        </Stack>
        <StatusBar style="light" />
      </FavoritesProvider>
    </AuthProvider>
  );
}

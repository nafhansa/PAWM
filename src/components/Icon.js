import { Ionicons } from '@expo/vector-icons';
import { COLORS, ICON } from '../theme/colors';

// Satu pintu untuk semua ikon. Nama yang dipakai layar adalah nama makna
// (misalnya "jam" atau "wifi"), bukan nama Ionicons, supaya satu makna selalu
// tampil dengan bentuk yang sama di seluruh aplikasi. Semua gaya garis.
const NAMES = {
  kembali: 'chevron-back',
  tutup: 'close',
  lanjut: 'chevron-forward',
  cari: 'search-outline',
  jam: 'time-outline',
  lokasi: 'location-outline',
  peta: 'map-outline',
  wifi: 'wifi-outline',
  luar: 'leaf-outline',
  bawa: 'bag-handle-outline',
  halal: 'shield-checkmark-outline',
  kafe: 'cafe-outline',
  kopi: 'cafe-outline',
  teh: 'leaf-outline',
  makanan: 'restaurant-outline',
  camilan: 'fast-food-outline',
  manis: 'ice-cream-outline',
  info: 'information-circle-outline',
  peringatan: 'alert-circle-outline',
  offline: 'cloud-offline-outline',
  kosong: 'file-tray-outline',
  favorit: 'heart-outline',
  favoritAktif: 'heart',
  bintang: 'star',
  bintangSetengah: 'star-half',
  bintangKosong: 'star-outline',
  orang: 'person-outline',
  email: 'mail-outline',
  sandi: 'lock-closed-outline',
  mata: 'eye-outline',
  mataTutup: 'eye-off-outline',
  keluar: 'log-out-outline',
  telepon: 'call-outline',
  tautan: 'open-outline',
  kompas: 'compass-outline',
  stok: 'cube-outline',
  resep: 'reader-outline',
  ulasan: 'chatbubble-ellipses-outline',
  foto: 'image-outline',
  ilustrasi: 'color-palette-outline',
};

export default function Icon({ name, size = 'md', color = COLORS.muted, style }) {
  const px = typeof size === 'number' ? size : ICON[size] || ICON.md;
  return <Ionicons name={NAMES[name] || name} size={px} color={color} style={style} />;
}

import { Platform } from 'react-native';

// Palet "Copal Caliber": biru langit Bandung dari nila tua sampai biru muda,
// dengan kuning sitrun sebagai satu-satunya aksen hangat. Nama token lama
// (primary, accent, prada, dan seterusnya) dipertahankan supaya semua layar
// ikut berganti tanpa diubah satu per satu.
export const PALETTE = {
  navy: '#263F77',
  cobalt: '#315A96',
  azure: '#4076B4',
  sky: '#5FB6E6',
  mist: '#8FC5EA',
  citron: '#E0DE50',
  ink: '#14213D',
};

export const COLORS = {
  primary: PALETTE.navy,
  primaryDeep: '#1A2D58', // dasar gradasi header
  accent: PALETTE.azure, // harga, ikon aktif, tautan
  accentSoft: '#E6F1FB', // latar label dan chip lembut
  prada: PALETTE.citron, // aksen hangat: motif, titik kawung, sorotan
  background: '#F4F7FC',
  card: '#FFFFFF',
  text: PALETTE.ink,
  muted: '#5B6B85',
  border: '#E2E8F2',
  danger: '#C2413A',
  success: '#2F7D5B',
  star: '#D9B92B', // sitrun yang digelapkan agar terbaca di latar putih
  white: '#FFFFFF',
  headerSub: '#BFD6F0',
  placeholder: '#E9EFF8',
  shadow: '#1A2D58',
  backgroundDark: '#0E1730',
  textDark: '#F4F7FC',
  overlay: 'rgba(20, 33, 61, 0.72)',
  chip: '#EDF3FB',
};

// Gradasi dipakai dengan sengaja di tiga tempat saja: header, tombol utama,
// dan ilustrasi menu. Arah selalu diagonal kiri atas ke kanan bawah.
export const GRADIENTS = {
  header: ['#1A2D58', PALETTE.navy, PALETTE.cobalt],
  primary: [PALETTE.navy, PALETTE.azure],
  sky: [PALETTE.azure, PALETTE.sky],
  citron: ['#F1EF8A', PALETTE.citron],
  scrim: ['rgba(20,33,61,0)', 'rgba(20,33,61,0.78)'],
};
export const GRADIENT_DIR = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };

// Judul memakai huruf serif supaya terasa seperti label kain, isi tetap huruf bawaan HP.
export const FONTS = {
  display: { fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }), fontWeight: '700' },
};

// Ukuran ikon yang diizinkan. Semua ikon memakai Ionicons gaya garis (outline).
export const ICON = { xs: 12, sm: 14, md: 18, lg: 22, xl: 40 };

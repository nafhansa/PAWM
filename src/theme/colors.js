import { Platform } from 'react-native';

// Palet "Sogan & Nila": diambil dari batik keraton Jawa yang memakai cokelat soga,
// biru nila (indigo), dan latar gading. Prada (emas) dipakai hemat untuk aksen.
export const COLORS = {
  primary: '#1F3A5F', // nila
  primaryDeep: '#14263F', // nila tua, latar header
  accent: '#9A5B2E', // sogan, harga dan chip aktif
  accentSoft: '#F1E3D0', // sogan pudar, latar label
  prada: '#C69A3A', // emas prada, motif dan bintang
  background: '#F7F1E6', // gading
  card: '#FFFCF6', // kertas
  text: '#231C15', // tinta
  muted: '#776A5B',
  border: '#E4D8C5',
  danger: '#A63D2F', // merah bata
  success: '#3F6B4A', // hijau daun pisang
  star: '#C69A3A',
  white: '#FFFFFF',
  headerSub: '#C9D3E3',
  placeholder: '#EADFCD',
  shadow: '#3B2A17',
  backgroundDark: '#14100C',
  textDark: '#F7F1E6',
  overlay: 'rgba(20, 38, 63, 0.72)',
  chip: '#EFE6D6',
};

// Judul memakai huruf serif supaya terasa seperti label kain, isi tetap huruf bawaan HP.
export const FONTS = {
  display: { fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }), fontWeight: '700' },
};

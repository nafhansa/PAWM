// 185000 -> "Rp185.000". Ditulis manual supaya tidak bergantung pada dukungan Intl di HP.
export function rupiah(value) {
  const n = Math.round(Number(value) || 0);
  return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Kategori menu: label, nama ikon (lihat components/Icon.js), dan pasangan warna
// gradasi untuk ilustrasi kartu. Semua dari keluarga biru palet, kecuali "manis"
// yang memakai sitrun supaya kategori penutup mudah dibedakan.
export const CATEGORIES = {
  kopi: { label: 'Kopi', icon: 'kopi', tint: ['#1A2D58', '#315A96'] },
  'non-kopi': { label: 'Non-kopi', icon: 'teh', tint: ['#315A96', '#5FB6E6'] },
  makanan: { label: 'Makanan', icon: 'makanan', tint: ['#263F77', '#4076B4'] },
  camilan: { label: 'Camilan', icon: 'camilan', tint: ['#4076B4', '#8FC5EA'] },
  manis: { label: 'Manis', icon: 'manis', tint: ['#F6F5CF', '#E0DE50'], ink: '#263F77' },
};

export function categoryLabel(key) {
  return CATEGORIES[key]?.label || (key ? key[0].toUpperCase() + key.slice(1) : 'Lainnya');
}

export function categoryStyle(key) {
  return CATEGORIES[key] || { label: categoryLabel(key), icon: 'kopi', tint: ['#263F77', '#4076B4'] };
}

// Gambar dari folder /media/ilustrasi/ dibuat dengan AI, jadi diberi label "Ilustrasi".
export function isIllustration(url) {
  return typeof url === 'string' && url.includes('/ilustrasi/');
}

// 185000 -> "Rp185.000". Ditulis manual supaya tidak bergantung pada dukungan Intl di HP.
export function rupiah(value) {
  const n = Math.round(Number(value) || 0);
  return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Kategori menu: label, ikon MaterialCommunityIcons, dan warna latar ilustrasi kartu.
export const CATEGORIES = {
  kopi: { label: 'Kopi', icon: 'coffee', tint: '#6B4226' },
  'non-kopi': { label: 'Non-kopi', icon: 'tea', tint: '#3F6B4A' },
  makanan: { label: 'Makanan', icon: 'rice', tint: '#1F3A5F' },
  camilan: { label: 'Camilan', icon: 'bowl-mix', tint: '#9A5B2E' },
  manis: { label: 'Manis', icon: 'cupcake', tint: '#8C4B5E' },
};

export function categoryLabel(key) {
  return CATEGORIES[key]?.label || (key ? key[0].toUpperCase() + key.slice(1) : 'Lainnya');
}

export function categoryStyle(key) {
  return CATEGORIES[key] || { label: categoryLabel(key), icon: 'coffee', tint: '#1F3A5F' };
}

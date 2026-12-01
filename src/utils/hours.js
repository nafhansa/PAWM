// Jam buka OpenStreetMap ("Mo-Fr 08:00-22:00; Sa-Su 09:00-23:00") ke bahasa Indonesia.
// Hanya menerjemahkan nama hari; format lain dibiarkan apa adanya.
const HARI = { Mo: 'Sen', Tu: 'Sel', We: 'Rab', Th: 'Kam', Fr: 'Jum', Sa: 'Sab', Su: 'Min', PH: 'Libur' };

// Nilai cuisine OSM yang umum di kafe Bandung; yang tidak dikenal ditampilkan apa adanya.
const SAJIAN = {
  coffee_shop: 'kedai kopi', regional: 'masakan daerah', indonesian: 'masakan Indonesia',
  bubble_tea: 'boba', ice_cream: 'es krim', cake: 'kue', donut: 'donat', tea: 'teh',
  burger: 'burger', chicken: 'ayam', noodle: 'mi', breakfast: 'sarapan', juice: 'jus',
  sandwich: 'roti isi', western: 'masakan barat',
};

export function formatCuisine(raw) {
  return raw
    .split(';')
    .map((c) => SAJIAN[c.trim()] || c.trim().replace(/_/g, ' '))
    .join(', ');
}

export function formatHours(raw) {
  if (!raw) return [];
  return raw
    .split(';')
    .map((part) =>
      part
        .trim()
        .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (d) => HARI[d])
        .replace(/\boff\b/g, 'tutup')
    )
    .filter(Boolean);
}

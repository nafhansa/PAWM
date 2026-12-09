// Kredit foto berlisensi terbuka yang dipakai sebagai gambar kafe. Kunci adalah
// nama berkas di /media/foto/. Foto dari cabang lain dengan merek yang sama
// diberi keterangan "cabang lain" supaya tidak dikira foto kafe tersebut.
export const PHOTO_CREDITS = {
  'mixue.webp': 'Baqotun0023, CC BY-SA 4.0, Wikimedia Commons (cabang lain)',
  'tomoro.webp': 'YT Arty, CC BY-SA 4.0, Wikimedia Commons (cabang lain)',
  'point-coffee.webp': 'Firzafp, CC BY-SA 4.0, Wikimedia Commons (cabang lain)',
  'es-kopi.webp': 'Kenny Louie, CC BY 2.0, Wikimedia Commons',
  'bubble-tea.webp': 'Missvain, CC BY 4.0, Wikimedia Commons',
};

export function photoCredit(url) {
  if (typeof url !== 'string' || !url.includes('/foto/')) return '';
  return PHOTO_CREDITS[url.split('?')[0].split('/').pop()] || '';
}

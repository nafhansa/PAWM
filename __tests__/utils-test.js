import { rupiah, categoryLabel } from '../src/utils/format';
import { padGrid } from '../src/utils/grid';
import { formatHours, formatCuisine } from '../src/utils/hours';

describe('format', () => {
  test('rupiah memakai titik ribuan', () => {
    expect(rupiah(185000)).toBe('Rp185.000');
    expect(rupiah(0)).toBe('Rp0');
    expect(rupiah(undefined)).toBe('Rp0');
  });
  test('categoryLabel: kategori dikenal, tak dikenal, dan kosong', () => {
    expect(categoryLabel('non-kopi')).toBe('Non-kopi');
    expect(categoryLabel('roti')).toBe('Roti');
    expect(categoryLabel(undefined)).toBe('Lainnya');
  });
});

describe('padGrid', () => {
  test('menambah kotak kosong di baris terakhir', () => {
    const r = padGrid([{ id: 1 }, { id: 2 }, { id: 3 }], 2);
    expect(r).toHaveLength(4);
    expect(r[3].spacer).toBe(true);
  });
  test('tidak menambah bila baris penuh', () => {
    expect(padGrid([{ id: 1 }, { id: 2 }], 2)).toHaveLength(2);
  });
});

describe('jam buka dan sajian kafe', () => {
  test('nama hari OSM diterjemahkan', () => {
    expect(formatHours('Mo-Fr 08:00-22:00; Sa,Su 09:00-23:00')).toEqual(['Sen-Jum 08:00-22:00', 'Sab,Min 09:00-23:00']);
    expect(formatHours('')).toEqual([]);
  });
  test('sajian dikenal diterjemahkan, tidak dikenal diberi spasi', () => {
    expect(formatCuisine('coffee_shop;regional')).toBe('kedai kopi, masakan daerah');
    expect(formatCuisine('fusion_food')).toBe('fusion food');
  });
});

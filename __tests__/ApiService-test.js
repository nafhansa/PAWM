// Alamat server diisi sebelum ApiService di-require (dibaca saat modul dimuat).
process.env.EXPO_PUBLIC_API_URL = 'http://server:8080/api';
process.env.EXPO_PUBLIC_INTEGRASI_URL = 'http://integrasi:8787';
const Api = require('../src/services/ApiService');

const ok = (data, status = 200) =>
  Promise.resolve({ ok: status < 400, status, text: () => Promise.resolve(JSON.stringify(data)) });

describe('ApiService: katalog dan kafe', () => {
  beforeEach(() => { global.fetch = jest.fn(); });

  test('getProducts membaca items dan menerjemahkan thumbnail menjadi image', async () => {
    fetch.mockReturnValueOnce(ok({ items: [{ id: 'a1', title: 'Kopi susu', price: 22000, thumbnail: 'x.jpg' }] }));
    const list = await Api.getProducts();
    expect(list[0]).toMatchObject({ id: 'a1', title: 'Kopi susu', image: 'x.jpg', recipe: null });
    expect(fetch.mock.calls[0][0]).toBe('http://server:8080/api/products?perPage=50&sort=-created');
  });

  test('searchProducts mengirim filter pencarian dan urutan harga ke server', async () => {
    fetch.mockReturnValueOnce(ok({ items: [] }));
    await Api.searchProducts('kopi', { sort: 'asc', category: 'kopi' });
    const url = decodeURIComponent(fetch.mock.calls[0][0]);
    expect(url).toContain("filter=title~'kopi' && category='kopi'");
    expect(url).toContain('sort=price');
  });

  test('tanda kutip pada kata kunci di-escape supaya filter tidak rusak', async () => {
    fetch.mockReturnValueOnce(ok({ items: [] }));
    await Api.getProducts({ search: "o'brien" });
    expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain("title~'o\\'brien'");
  });

  test('getCafes menerjemahkan fasilitas ke boolean', async () => {
    fetch.mockReturnValueOnce(ok({ items: [{ id: 'c1', name: 'Kafe', wifi: 1, outdoor_seating: 0 }], totalItems: 1 }));
    const res = await Api.getCafes();
    expect(res.items[0]).toMatchObject({ id: 'c1', wifi: true, outdoor: false, area: 'Bandung' });
  });
});

describe('ApiService: rekomendasi (layanan integrasi)', () => {
  beforeEach(() => { global.fetch = jest.fn(); });

  const hasil = {
    retrievedAt: '2026-12-10T00:00:00Z',
    sumber: { avela: { status: 'ok' } },
    peringatan: ['Data udara tidak tersedia.'],
    hasil: [
      { cafeId: 'k1', nama: 'Kozi', alamat: 'Dago', kecamatan: 'Coblong', skor: 85, alasan: ['Tersedia WiFi'],
        penanda: { udara: { status: 'tidak_sehat', pm25: 89.9 }, pedulisampah: { wilayah: 'RW 05' } } },
      { cafeId: 'k2', nama: 'Tanpa penanda', skor: 50 },
    ],
  };

  test('getRekomendasi memanggil layanan integrasi dengan parameter yang benar', async () => {
    fetch.mockReturnValueOnce(ok(hasil));
    await Api.getRekomendasi({ bukaSampai: '21:00', outdoor: 'bebas', wifi: 'ya', kecamatan: 'Coblong' });
    const url = fetch.mock.calls[0][0];
    expect(url.startsWith('http://integrasi:8787/rekomendasi?')).toBe(true);
    expect(url).toContain('buka_sampai=21%3A00');
    expect(url).toContain('wifi=ya');
    expect(url).toContain('kecamatan=Coblong');
  });

  test('toRekomendasi: penanda udara dan peduli sampah ikut diterjemahkan', async () => {
    fetch.mockReturnValueOnce(ok(hasil));
    const r = await Api.getRekomendasi({ bukaSampai: '', outdoor: 'bebas', wifi: 'bebas', kecamatan: '' });
    expect(r.items[0]).toMatchObject({ id: 'k1', name: 'Kozi', score: 85, air: { status: 'tidak_sehat', pm25: 89.9 } });
    expect(r.items[0].wasteArea.wilayah).toBe('RW 05');
    expect(r.warnings).toEqual(['Data udara tidak tersedia.']);
  });

  test('hasil tanpa penanda memakai nilai bawaan (udara tidak tersedia, tanpa penanda sampah)', async () => {
    fetch.mockReturnValueOnce(ok(hasil));
    const r = await Api.getRekomendasi({ bukaSampai: '', outdoor: 'bebas', wifi: 'bebas', kecamatan: '' });
    expect(r.items[1].air).toEqual({ status: 'tidak_tersedia' });
    expect(r.items[1].wasteArea).toBeNull();
    expect(r.items[1].reasons).toEqual([]);
  });

  test('tanpa .env, layanan integrasi memakai alamat VPS bawaan', () => {
    jest.isolateModules(() => {
      process.env.EXPO_PUBLIC_INTEGRASI_URL = '';
      const Bawaan = require('../src/services/ApiService');
      expect(Bawaan.REKOMENDASI_AKTIF).toBe(true);
    });
    process.env.EXPO_PUBLIC_INTEGRASI_URL = 'http://integrasi:8787';
  });

  test('layanan integrasi dimatikan (off), aplikasi menolak dengan pesan jelas', async () => {
    jest.isolateModules(() => {
      process.env.EXPO_PUBLIC_INTEGRASI_URL = 'off';
      const Tanpa = require('../src/services/ApiService');
      expect(Tanpa.REKOMENDASI_AKTIF).toBe(false);
      return expect(Tanpa.getRekomendasi({})).rejects.toThrow('belum diatur');
    });
    process.env.EXPO_PUBLIC_INTEGRASI_URL = 'http://integrasi:8787';
  });
});

describe('ApiService: akun, favorit, ulasan, galat', () => {
  beforeEach(() => { global.fetch = jest.fn(); });

  test('login mengirim identity dan password, mengembalikan token dan pengguna', async () => {
    fetch.mockReturnValue(ok({ token: 'abc', record: { id: 'u1', email: 'budi@itb.ac.id', name: 'Budi' } }));
    const res = await Api.login(' budi@itb.ac.id ', 'rahasia123');
    expect(res).toEqual({ token: 'abc', user: { id: 'u1', name: 'Budi', email: 'budi@itb.ac.id' } });
    const [url, opt] = fetch.mock.calls[0];
    expect(url).toMatch(/\/auth\/auth-with-password$/);
    expect(JSON.parse(opt.body)).toEqual({ identity: 'budi@itb.ac.id', password: 'rahasia123' });
  });

  test('token dikirim apa adanya di header Authorization (tanpa awalan Bearer)', async () => {
    fetch.mockReturnValue(ok({ items: [{ id: 'f1', product_id: 'p1' }] }));
    const favs = await Api.getFavorites('TOKEN123');
    expect(favs).toEqual([{ id: 'f1', productId: 'p1' }]);
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('TOKEN123');
  });

  test('addReview tidak mengirim user_id (server mengambil dari token)', async () => {
    fetch.mockReturnValue(ok({ id: 'r1', user_id: 'u1', rating: 5, comment: 'enak' }));
    await Api.addReview('T', 'p1', { rating: 5, comment: ' enak ' });
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body).toEqual({ product_id: 'p1', rating: 5, comment: 'enak' });
  });

  test('removeFavorite memakai metode DELETE', async () => {
    fetch.mockReturnValue(ok(null, 204));
    await Api.removeFavorite('T', 'f1');
    expect(fetch.mock.calls[0][1].method).toBe('DELETE');
  });

  test('server mati: status 0 dan pesan tidak bisa terhubung', async () => {
    fetch.mockRejectedValue(new TypeError('Network request failed'));
    await expect(Api.getProducts()).rejects.toMatchObject({ status: 0, message: expect.stringContaining('Tidak bisa terhubung') });
  });

  test('401 menghasilkan pesan sesi berakhir', async () => {
    fetch.mockReturnValue(ok({ message: 'x' }, 401));
    await expect(Api.getFavorites('T')).rejects.toMatchObject({ status: 401, message: 'Sesi berakhir, silakan masuk lagi' });
  });

  test('429 dari rate limit gateway menghasilkan pesan tunggu sebentar', async () => {
    fetch.mockReturnValue(ok({ galat: 'Terlalu banyak permintaan.' }, 429));
    await expect(Api.getProducts()).rejects.toMatchObject({ status: 429, message: 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.' });
  });

  test('400 dengan pesan field dari server memakai pesan field itu', async () => {
    fetch.mockReturnValue(ok({ data: { email: { message: 'Email sudah dipakai' } } }, 400));
    await expect(Api.login('a@b.co', 'x')).rejects.toMatchObject({ status: 400, message: 'Email sudah dipakai' });
  });

  test('waktu habis 10 detik menghasilkan pesan khusus', async () => {
    const err = new Error('aborted'); err.name = 'AbortError';
    fetch.mockRejectedValue(err);
    await expect(Api.getProducts()).rejects.toMatchObject({ status: 0, message: 'Server tidak menjawab dalam 10 detik' });
  });
});

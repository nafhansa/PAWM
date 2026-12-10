// Satu-satunya tempat aplikasi berbicara dengan server Veriqu (gateway Nginx di STB).
// Layar tidak memanggil fetch sendiri; mereka memakai fungsi di bawah ini.
//
// Alamat server dibaca dari .env:  EXPO_PUBLIC_API_URL=https://veriqu.stei.fun/api
// Data dari server diterjemahkan ke bentuk yang dipakai app (fungsi toProduct, toReview),
// supaya perubahan nama field di PocketBase cukup diubah di berkas ini.

const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://veriqu.stei.fun/api').replace(/\/+$/, '');
// Layanan rekomendasi (menggabungkan data Veriqu, Avela, dan FlowGanic). Aplikasi tidak memanggil Avela atau
// FlowGanic langsung dan tidak menyimpan kunci mitra; semuanya lewat layanan ini.
// Bawaan menunjuk ke VPS supaya Expo Go dan build tanpa .env tetap bisa memakai layar Cocok.
// Isi EXPO_PUBLIC_INTEGRASI_URL=off untuk mematikan layar Cocok.
const INTEGRASI_ENV = process.env.EXPO_PUBLIC_INTEGRASI_URL;
const INTEGRASI_URL = (INTEGRASI_ENV === 'off' ? '' : INTEGRASI_ENV || 'https://104-234-177-109.sslip.io').replace(/\/+$/, '');
const TIMEOUT_MS = 10000;

export class ApiError extends Error {
  // status 0 berarti server tidak terjangkau (offline, salah alamat, atau waktu habis)
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

function errorMessage(status, data) {
  const fields = data && data.data ? Object.values(data.data) : [];
  if (fields.length && fields[0].message) return fields[0].message;
  // pesan umum PocketBase berbahasa Inggris, jadi diganti pesan sendiri
  if (status === 400) return 'Permintaan ditolak server. Periksa lagi isian kamu.';
  if (status === 401) return 'Sesi berakhir, silakan masuk lagi';
  if (status === 403) return 'Kamu tidak punya akses untuk aksi ini';
  if (status === 404) return 'Data tidak ditemukan';
  // 429 dari rate limit gateway Nginx (10 permintaan/detik, login 5/menit)
  if (status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.';
  return `Server bermasalah (kode ${status})`;
}

async function request(path, { method = 'GET', body, token, base = BASE_URL } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(base + path, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) throw new ApiError(errorMessage(res.status, data), res.status);
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(
      e.name === 'AbortError'
        ? 'Server tidak menjawab dalam 10 detik'
        : 'Tidak bisa terhubung ke server. Cek koneksi internet.',
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

// Kutip nilai untuk filter PocketBase, mis. title~'kopi'
const quote = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const qs = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

function toProduct(r) {
  return {
    id: r.id,
    title: r.title,
    description: r.description || '',
    category: r.category,
    price: r.price,
    rating: r.rating,
    stock: r.stock,
    image: r.thumbnail,
    recipe: r.recipe || null, // { porsi, bahan: [], langkah: [] }
  };
}

function toCafe(r) {
  return {
    id: r.id,
    name: r.name,
    address: r.address || '',
    area: r.area || 'Bandung',
    lat: r.lat,
    lon: r.lon,
    openingHours: r.opening_hours || '',
    cuisine: r.cuisine || '',
    wifi: !!r.wifi,
    outdoor: !!r.outdoor_seating,
    takeaway: !!r.takeaway,
    halal: !!r.halal,
    osmRef: r.osm_ref,
    image: r.thumbnail || '',
  };
}

function toReview(r) {
  return { id: r.id, userId: r.user_id, rating: r.rating, comment: r.comment || '', created: r.created };
}

function toUser(r) {
  return { id: r.id, name: r.name || r.email, email: r.email };
}

// ---------- Katalog Produk ----------
// sort: null | 'asc' | 'desc' (harga)
export async function getProducts({ search = '', sort = null, category = null } = {}) {
  const filters = [];
  if (search.trim()) filters.push(`title~${quote(search.trim())}`);
  if (category) filters.push(`category=${quote(category)}`);
  const data = await request(
    '/products?' +
      qs({
        perPage: 50,
        sort: sort === 'asc' ? 'price' : sort === 'desc' ? '-price' : '-created',
        filter: filters.join(' && '),
      })
  );
  return data.items.map(toProduct);
}

// Pencarian di server: dipanggil saat kata kunci minimal 3 huruf (lihat layar Menu).
export function searchProducts(query, { sort = null, category = null } = {}) {
  return getProducts({ search: query, sort, category });
}

// Dipakai tab Favorit: ambil banyak produk sekaligus berdasarkan id.
export async function getProductsByIds(ids) {
  if (!ids.length) return [];
  const data = await request(
    '/products?' + qs({ perPage: 200, filter: ids.map((id) => `id=${quote(id)}`).join(' || ') })
  );
  return data.items.map(toProduct);
}

export async function getProduct(id) {
  return toProduct(await request(`/products/${encodeURIComponent(id)}`));
}

// ---------- Direktori kafe Bandung (data OpenStreetMap) ----------
// Mengembalikan satu halaman: { items, page, totalPages, totalItems }
// facilities: daftar kunci fasilitas yang wajib ada, misalnya ['wifi', 'outdoor'].
const FACILITY_FIELDS = { wifi: 'wifi', outdoor: 'outdoor_seating', takeaway: 'takeaway' };

export async function getCafes({ search = '', area = null, page = 1, facilities = [] } = {}) {
  const filters = [];
  if (search.trim()) filters.push(`name~${quote(search.trim())}`);
  if (area) filters.push(`area=${quote(area)}`);
  facilities.forEach((f) => FACILITY_FIELDS[f] && filters.push(`${FACILITY_FIELDS[f]}=true`));
  const data = await request(
    '/cafes?' + qs({ page, perPage: 30, sort: 'name', filter: filters.join(' && ') })
  );
  return { ...data, items: data.items.map(toCafe) };
}

export async function getCafe(id) {
  return toCafe(await request(`/cafes/${encodeURIComponent(id)}`));
}

// ---------- Rekomendasi kafe (layanan integrasi) ----------
export const REKOMENDASI_AKTIF = INTEGRASI_URL !== '';

function toRekomendasi(h) {
  return {
    id: h.cafeId,
    name: h.nama,
    address: h.alamat || '',
    area: h.kecamatan || '',
    score: h.skor,
    reasons: h.alasan || [],
    air: h.penanda?.udara || { status: 'tidak_tersedia' }, // baik | sedang | tidak_sehat | ... | tidak_tersedia
    wasteArea: h.penanda?.pedulisampah || null,
  };
}

// pref: { bukaSampai: 'JJ:MM' | '', outdoor: 'bebas'|'ya'|'tidak', wifi: 'bebas'|'ya', kecamatan: '' }
export async function getRekomendasi(pref) {
  if (!INTEGRASI_URL) throw new ApiError('Layanan rekomendasi belum diatur di aplikasi ini.', 0);
  const data = await request(
    '/rekomendasi?' +
      qs({
        buka_sampai: pref.bukaSampai,
        outdoor: pref.outdoor,
        wifi: pref.wifi,
        kecamatan: pref.kecamatan,
        limit: 15,
      }),
    { base: INTEGRASI_URL }
  );
  return {
    items: data.hasil.map(toRekomendasi),
    warnings: data.peringatan || [],
    retrievedAt: data.retrievedAt,
    sources: data.sumber || {},
  };
}

// ---------- Akun ----------
export async function login(email, password) {
  const data = await request('/auth/auth-with-password', {
    method: 'POST',
    body: { identity: email.trim(), password },
  });
  return { token: data.token, user: toUser(data.record) };
}

export async function register({ nama, email, password }) {
  await request('/auth/records', {
    method: 'POST',
    body: { name: nama.trim(), email: email.trim(), password, passwordConfirm: password },
  });
  return login(email, password);
}

// ---------- Favorit (hanya milik pengguna yang login) ----------
export async function getFavorites(token) {
  const data = await request('/favorites?perPage=200', { token });
  return data.items.map((f) => ({ id: f.id, productId: f.product_id }));
}

export async function addFavorite(token, userId, productId) {
  const f = await request('/favorites', {
    method: 'POST',
    token,
    body: { user: userId, product_id: productId },
  });
  return { id: f.id, productId: f.product_id };
}

export async function removeFavorite(token, favoriteId) {
  await request(`/favorites/${encodeURIComponent(favoriteId)}`, { method: 'DELETE', token });
}

// ---------- Ulasan ----------
export async function getReviews(token, productId) {
  const data = await request(
    // koleksi reviews tidak punya field created, jadi tidak diurutkan
    '/reviews?' + qs({ perPage: 50, filter: `product_id=${quote(productId)}` }),
    { token }
  );
  return data.items.map(toReview);
}

// user_id tidak dikirim: server mengambil identitas pengulas dari token
export async function addReview(token, productId, { rating, comment }) {
  return toReview(
    await request('/reviews', {
      method: 'POST',
      token,
      body: { product_id: productId, rating, comment: comment.trim() },
    })
  );
}

export const API_URL = BASE_URL;

// Validasi form. Setiap fungsi mengembalikan objek pesan error; kosong berarti valid.
const EMAIL = /^\S+@\S+\.\S+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL.test(email.trim())) errors.email = 'Format email tidak valid';
  if (!password) errors.password = 'Password wajib diisi';
  return errors;
}

export function validateRegister({ nama, email, password, konfirmasi }) {
  const errors = {};
  if (nama.trim().length < 2) errors.nama = 'Nama minimal 2 huruf';
  if (!EMAIL.test(email.trim())) errors.email = 'Format email tidak valid';
  if (password.length < 8) errors.password = 'Password minimal 8 karakter';
  if (konfirmasi !== password) errors.konfirmasi = 'Konfirmasi password tidak sama';
  return errors;
}

export function validateReview({ rating, comment }) {
  const errors = {};
  if (!(rating >= 1 && rating <= 5)) errors.rating = 'Pilih 1 sampai 5 bintang';
  if (comment.trim().length > 500) errors.comment = 'Komentar maksimal 500 karakter';
  return errors;
}

// Preferensi rekomendasi: jam boleh kosong, kalau diisi harus berformat JJ:MM (00:00 sampai 23:59).
export function validateRekomendasi({ bukaSampai }) {
  const errors = {};
  if (bukaSampai.trim() && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(bukaSampai.trim())) {
    errors.bukaSampai = 'Tulis jam seperti 21:00';
  }
  return errors;
}

// True bila masih ada field teks yang kosong.
export function hasEmptyField(values) {
  return Object.values(values).some((v) => typeof v === 'string' && v.trim() === '');
}

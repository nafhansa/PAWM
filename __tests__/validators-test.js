import {
  validateLogin, validateRegister, validateReview, validateRekomendasi, hasEmptyField,
} from '../src/utils/validators';

describe('validateLogin', () => {
  test('data valid tidak menghasilkan error', () => {
    expect(validateLogin({ email: 'budi@itb.ac.id', password: 'rahasia123' })).toEqual({});
  });
  test('email salah format menghasilkan error email', () => {
    expect(validateLogin({ email: 'budi@', password: 'x' }).email).toBe('Format email tidak valid');
  });
  test('password kosong menghasilkan error password', () => {
    expect(validateLogin({ email: 'budi@itb.ac.id', password: '' }).password).toBe('Password wajib diisi');
  });
});

describe('validateRegister', () => {
  const valid = { nama: 'Budi', email: 'budi@itb.ac.id', password: 'rahasia123', konfirmasi: 'rahasia123' };
  test('data valid tidak menghasilkan error', () => {
    expect(validateRegister(valid)).toEqual({});
  });
  test('nama kosong dan password pendek menghasilkan dua error', () => {
    const errors = validateRegister({ ...valid, nama: ' ', password: '123', konfirmasi: '123' });
    expect(Object.keys(errors)).toEqual(['nama', 'password']);
  });
  test('konfirmasi yang berbeda ditolak', () => {
    expect(validateRegister({ ...valid, konfirmasi: 'lain' }).konfirmasi).toBe('Konfirmasi password tidak sama');
  });
});

describe('validateReview', () => {
  test('rating 0 ditolak, rating 5 diterima', () => {
    expect(validateReview({ rating: 0, comment: '' }).rating).toBe('Pilih 1 sampai 5 bintang');
    expect(validateReview({ rating: 5, comment: 'enak' })).toEqual({});
  });
  test('komentar lebih dari 500 karakter ditolak', () => {
    expect(validateReview({ rating: 4, comment: 'a'.repeat(501) }).comment).toBe('Komentar maksimal 500 karakter');
  });
});

describe('validateRekomendasi (jam buka)', () => {
  test.each(['', '21:00', '9:30', '23:59', '00:00'])('"%s" dianggap valid', (jam) => {
    expect(validateRekomendasi({ bukaSampai: jam })).toEqual({});
  });
  test.each(['24:00', '12:60', '2100', 'malam', '12:5'])('"%s" ditolak', (jam) => {
    expect(validateRekomendasi({ bukaSampai: jam }).bukaSampai).toBe('Tulis jam seperti 21:00');
  });
});

describe('hasEmptyField', () => {
  test('mendeteksi isian kosong atau hanya spasi', () => {
    expect(hasEmptyField({ a: 'x', b: '  ' })).toBe(true);
    expect(hasEmptyField({ a: 'x', b: 'y' })).toBe(false);
  });
});

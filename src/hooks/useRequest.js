import { useCallback, useEffect, useState } from 'react';

// Menjalankan fetcher (fungsi yang mengembalikan Promise) setiap fetcher berubah,
// lalu menyimpan hasilnya sebagai { status, data, error }.
// fetcher wajib dibungkus useCallback di layar supaya tidak dipanggil di setiap render.
//   reload()  -> tampilkan "memuat" lalu ambil ulang (untuk tombol Coba lagi)
//   refresh() -> ambil ulang diam-diam, data lama tetap tampil (untuk tarik-untuk-segarkan)
export function useRequest(fetcher, enabled = true) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null, refreshing: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let ignore = false; // jawaban lama dibuang bila layar sudah meminta data baru
    fetcher().then(
      (data) => {
        if (!ignore) setState({ status: 'ready', data, error: null, refreshing: false });
      },
      (error) => {
        if (!ignore) setState((s) => ({ status: 'error', data: s.data, error, refreshing: false }));
      }
    );
    return () => {
      ignore = true;
    };
  }, [fetcher, enabled, attempt]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }));
    setAttempt((a) => a + 1);
  }, []);

  const refresh = useCallback(() => {
    setState((s) => ({ ...s, refreshing: true }));
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, reload, refresh };
}

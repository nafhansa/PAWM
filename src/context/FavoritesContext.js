import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as Api from '../services/ApiService';
import { useAuth } from './AuthContext';

// Favorit sekarang disimpan di account-service, bukan di HP.
// Isinya pasangan { id: id record favorit, productId }. id dibutuhkan untuk menghapus.
// owner mencatat token pemilik data, supaya favorit akun lama tidak tampil setelah ganti akun.
const FavoritesContext = createContext(null);
const EMPTY = { owner: null, items: [], error: null };

export function FavoritesProvider({ children }) {
  const { token, user, signOut } = useAuth();
  const [data, setData] = useState(EMPTY);

  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    if (!token) return undefined;
    let ignore = false;
    Api.getFavorites(token).then(
      (items) => {
        if (!ignore) setData({ owner: token, items, error: null });
      },
      (e) => {
        if (ignore) return;
        if (e.status === 401) signOut();
        setData({ owner: token, items: [], error: e.message });
      }
    );
    return () => {
      ignore = true;
    };
  }, [token, signOut, attempt]);

  const fresh = token && data.owner === token;
  const favorites = fresh ? data.items : [];
  const status = !token ? 'idle' : !fresh ? 'loading' : data.error ? 'error' : 'ready';
  const setItems = (fn) => setData((d) => ({ ...d, items: fn(d.items) }));

  const isFavorite = (productId) => favorites.some((f) => f.productId === productId);

  // Mengembalikan false bila belum login, supaya layar bisa membuka halaman Masuk.
  // Tampilan langsung berubah, lalu dikembalikan bila server menolak.
  const toggleFavorite = async (productId) => {
    if (!token) return false;
    const existing = favorites.find((f) => f.productId === productId);
    if (existing) {
      setItems((list) => list.filter((f) => f.id !== existing.id));
      try {
        await Api.removeFavorite(token, existing.id);
      } catch (e) {
        setItems((list) => [...list, existing]);
        throw e;
      }
    } else {
      const temp = { id: `sementara-${productId}`, productId };
      setItems((list) => [...list, temp]);
      try {
        const saved = await Api.addFavorite(token, user.id, productId);
        setItems((list) => list.map((f) => (f.id === temp.id ? saved : f)));
      } catch (e) {
        setItems((list) => list.filter((f) => f.id !== temp.id));
        throw e;
      }
    }
    return true;
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, status, error: data.error, reload, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites harus dipakai di dalam FavoritesProvider');
  return ctx;
}

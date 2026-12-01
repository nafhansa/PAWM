import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Api from '../services/ApiService';

// Menyimpan sesi login (token + data pengguna). Token disimpan di AsyncStorage
// supaya pengguna tidak perlu login ulang setiap membuka aplikasi.
const STORAGE_KEY = 'veriqu:auth';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // { token, user } | null
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setSession(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // useCallback menjaga fungsi tetap sama antar-render, karena FavoritesProvider
  // memakai signOut sebagai dependensi useEffect.
  const save = useCallback((next) => {
    setSession(next);
    if (next) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    else AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const signIn = useCallback(async (email, password) => save(await Api.login(email, password)), [save]);
  const signUp = useCallback(async (form) => save(await Api.register(form)), [save]);
  const signOut = useCallback(() => save(null), [save]);

  return (
    <AuthContext.Provider
      value={{
        ready,
        token: session?.token ?? null,
        user: session?.user ?? null,
        signIn,
        signUp,
        signOut,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}

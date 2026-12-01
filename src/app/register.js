import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../theme/colors';
import { hasEmptyField, validateRegister } from '../utils/validators';
import { useAuth } from '../context/AuthContext';
import AuthShell, { FormAlert } from '../components/AuthShell';
import CustomInput from '../components/CustomInput';
import Button from '../components/Button';

const EMPTY = { nama: '', email: '', password: '', konfirmasi: '' };

export default function Register() {
  const { signUp } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const errors = validateRegister(values);

  const set = (key) => (text) => setValues((v) => ({ ...v, [key]: text }));
  // Error tampil setelah field diisi, atau semuanya setelah tombol Daftar ditekan.
  const errorOf = (key) => (submitted || values[key] !== '' ? errors[key] : null);

  const submit = async () => {
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length) return;
    setLoading(true);
    try {
      await signUp(values);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      setServerError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Buat akun" caption="Gratis. Cukup nama, email, dan password.">
      <FormAlert message={serverError} />
      <CustomInput
        label="Nama"
        icon="person-outline"
        placeholder="Nama panggilan"
        value={values.nama}
        onChangeText={set('nama')}
        error={errorOf('nama')}
      />
      <CustomInput
        label="Email"
        icon="mail-outline"
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={values.email}
        onChangeText={set('email')}
        error={errorOf('email')}
      />
      <CustomInput
        label="Password"
        icon="lock-closed-outline"
        placeholder="Minimal 8 karakter"
        secureTextEntry
        autoCapitalize="none"
        value={values.password}
        onChangeText={set('password')}
        error={errorOf('password')}
      />
      <CustomInput
        label="Ulangi password"
        icon="lock-closed-outline"
        placeholder="Ketik ulang password"
        secureTextEntry
        autoCapitalize="none"
        value={values.konfirmasi}
        onChangeText={set('konfirmasi')}
        error={errorOf('konfirmasi')}
      />
      <View style={styles.gap}>
        <Button
          title="Daftar"
          onPress={submit}
          loading={loading}
          disabled={hasEmptyField(values)}
        />
      </View>
      <View style={styles.switch}>
        <Text style={styles.switchText}>Sudah punya akun?</Text>
        <Text style={styles.link} onPress={() => router.replace('/login')}>
          Masuk
        </Text>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: 6 },
  switch: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 6 },
  switchText: { color: COLORS.muted },
  link: { color: COLORS.accent, fontWeight: '700' },
});

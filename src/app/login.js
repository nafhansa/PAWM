import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../theme/colors';
import { validateLogin } from '../utils/validators';
import { useAuth } from '../context/AuthContext';
import AuthShell, { FormAlert } from '../components/AuthShell';
import CustomInput from '../components/CustomInput';
import Button from '../components/Button';

export default function Login() {
  const { signIn } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const errors = validateLogin(values);

  const set = (key) => (text) => setValues((v) => ({ ...v, [key]: text }));
  const errorOf = (key) => (submitted ? errors[key] : null);

  const submit = async () => {
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length) return;
    setLoading(true);
    try {
      await signIn(values.email, values.password);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      // PocketBase membalas 400 untuk email/password yang salah
      setServerError(e.status === 400 ? 'Email atau password salah' : e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Masuk" caption="Masuk untuk menyimpan favorit dan menulis ulasan.">
      <FormAlert message={serverError} />
      <CustomInput
        label="Email"
        icon="mail-outline"
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={values.email}
        onChangeText={set('email')}
        error={errorOf('email')}
      />
      <CustomInput
        label="Password"
        icon="lock-closed-outline"
        placeholder="Password akunmu"
        secureTextEntry
        autoCapitalize="none"
        value={values.password}
        onChangeText={set('password')}
        error={errorOf('password')}
        onSubmitEditing={submit}
      />
      <View style={styles.gap}>
        <Button title="Masuk" onPress={submit} loading={loading} />
      </View>
      <View style={styles.switch}>
        <Text style={styles.switchText}>Belum punya akun?</Text>
        <Text style={styles.link} onPress={() => router.replace('/register')}>
          Daftar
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

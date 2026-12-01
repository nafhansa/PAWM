import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { COLORS, FONTS } from '../theme/colors';
import Kawung from './Kawung';
import Tumpal from './Tumpal';

// Kerangka bersama layar Masuk dan Daftar: pita nila bermotif kawung di atas, form di bawah.
export default function AuthShell({ title, caption, children }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.band, { paddingTop: insets.top + 12 }]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            hitSlop={10}
            style={[styles.close, { top: insets.top + 8 }]}>
            <Ionicons name="close" size={22} color={COLORS.white} />
          </Pressable>
          <Kawung size={58} color={COLORS.accentSoft} dot={COLORS.prada} />
          <Text style={styles.brand}>Veriqu</Text>
          <Text style={styles.tagline}>Cek ulasan asli sebelum beli.</Text>
        </View>
        <Tumpal color={COLORS.background} background={COLORS.primaryDeep} />
        <View style={styles.body}>
          <Text style={styles.title}>{title}</Text>
          {caption ? <Text style={styles.caption}>{caption}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Kotak pesan gagal dari server (mis. password salah)
export function FormAlert({ message }) {
  if (!message) return null;
  return (
    <View style={styles.alert}>
      <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
      <Text style={styles.alertText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1 },
  band: { backgroundColor: COLORS.primaryDeep, alignItems: 'center', paddingBottom: 26 },
  close: { position: 'absolute', left: 16, padding: 4 },
  brand: { ...FONTS.display, color: COLORS.white, fontSize: 30, marginTop: 14, letterSpacing: 0.5 },
  tagline: { color: COLORS.headerSub, marginTop: 4, fontSize: 14 },
  body: { padding: 22 },
  title: { ...FONTS.display, fontSize: 24, color: COLORS.text },
  caption: { marginTop: 4, marginBottom: 18, color: COLORS.muted, lineHeight: 20 },
  alert: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F6E1DC', borderRadius: 12, padding: 12, marginBottom: 14,
  },
  alertText: { flex: 1, color: COLORS.danger, fontSize: 13 },
});

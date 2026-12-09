import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../theme/colors';
import * as Api from '../../services/ApiService';
import { validateRekomendasi } from '../../utils/validators';
import { useRequest } from '../../hooks/useRequest';
import HeaderBar from '../../components/HeaderBar';
import CustomInput from '../../components/CustomInput';
import Button from '../../components/Button';
import { EmptyState, ErrorState, Loading } from '../../components/StateView';

const JAM_CEPAT = ['18:00', '20:00', '22:00'];
const TEMPAT = [
  { key: 'bebas', label: 'Bebas' },
  { key: 'ya', label: 'Ada area luar' },
  { key: 'tidak', label: 'Tanpa area luar' },
];
const WIFI = [
  { key: 'bebas', label: 'Bebas' },
  { key: 'ya', label: 'Perlu WiFi' },
];
const KECAMATAN = ['', 'Coblong', 'Bandung Wetan', 'Sumur Bandung', 'Lengkong', 'Sukajadi'];

// Tampilan penanda udara dari Avela setelah diterjemahkan layanan integrasi.
const UDARA = {
  baik: { teks: 'Udara baik', warna: COLORS.success },
  sedang: { teks: 'Udara sedang', warna: COLORS.accent },
  tidak_sehat: { teks: 'Udara tidak sehat', warna: COLORS.danger },
  sangat_tidak_sehat: { teks: 'Udara sangat tidak sehat', warna: COLORS.danger },
  berbahaya: { teks: 'Udara berbahaya', warna: COLORS.danger },
  tidak_tersedia: { teks: 'Data udara belum tersedia', warna: COLORS.muted },
};

function Pilihan({ opsi, nilai, onPilih }) {
  return (
    <View style={styles.chipRow}>
      {opsi.map((o) => (
        <Pressable key={o.key} onPress={() => onPilih(o.key)} style={[styles.chip, nilai === o.key && styles.chipActive]}>
          <Text style={[styles.chipText, nilai === o.key && styles.chipTextActive]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Pill({ ikon, teks, warna }) {
  return (
    <View style={[styles.pill, { borderColor: warna }]}>
      <Ionicons name={ikon} size={12} color={warna} />
      <Text style={[styles.pillText, { color: warna }]}>{teks}</Text>
    </View>
  );
}

function Hasil({ item, onPress }) {
  const udara = UDARA[item.air.status] || UDARA.tidak_tersedia;
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.cardHead}>
        <View style={styles.cardTitle}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.addr} numberOfLines={1}>{item.address || item.area}</Text>
        </View>
        <View style={styles.score}>
          <Text style={styles.scoreNum}>{item.score}</Text>
          <Text style={styles.scoreLabel}>skor</Text>
        </View>
      </View>
      {item.reasons.length ? (
        <View style={styles.reasons}>
          {item.reasons.map((r) => (
            <Text key={r} style={styles.reason}>
              {'•'} {r}
            </Text>
          ))}
        </View>
      ) : null}
      <View style={styles.pills}>
        <Pill ikon="cloud-outline" teks={udara.teks} warna={udara.warna} />
        {item.wasteArea ? <Pill ikon="leaf-outline" teks={`Peduli sampah, ${item.wasteArea.wilayah}`} warna={COLORS.success} /> : null}
      </View>
    </Pressable>
  );
}

export default function Rekomendasi() {
  const [form, setForm] = useState({ bukaSampai: '', outdoor: 'bebas', wifi: 'bebas', kecamatan: '' });
  const [pref, setPref] = useState(null); // preferensi yang sudah dikirim
  const [submitted, setSubmitted] = useState(false);
  const errors = validateRekomendasi(form);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const fetcher = useCallback(() => Api.getRekomendasi(pref), [pref]);
  const req = useRequest(fetcher, pref !== null && Api.REKOMENDASI_AKTIF);

  const cari = () => {
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    setPref({ ...form, bukaSampai: form.bukaSampai.trim() }); // objek baru memicu pengambilan ulang
  };

  let hasil;
  if (!Api.REKOMENDASI_AKTIF) {
    hasil = (
      <EmptyState
        icon="construct-outline"
        title="Layanan rekomendasi belum diatur"
        text="Alamat layanan diisi lewat EXPO_PUBLIC_INTEGRASI_URL di berkas .env, lalu aplikasi dijalankan ulang."
      />
    );
  } else if (pref === null) {
    hasil = (
      <EmptyState
        icon="compass-outline"
        title="Atur preferensi dulu"
        text="Pilih jam, tempat, dan WiFi yang kamu butuhkan, lalu tekan Cari rekomendasi."
      />
    );
  } else if (req.status === 'loading') hasil = <Loading text="Mencari kafe yang cocok..." />;
  else if (req.status === 'error') hasil = <ErrorState message={req.error?.message} onRetry={req.reload} />;
  else if (req.data) {
    hasil = (
      <View>
        {req.data.warnings.length ? (
          <View style={styles.warn}>
            <Ionicons name="warning-outline" size={18} color={COLORS.accent} />
            <View style={styles.warnBody}>
              {req.data.warnings.map((w) => (
                <Text key={w} style={styles.warnText}>{w}</Text>
              ))}
            </View>
          </View>
        ) : null}
        {req.data.items.length ? (
          <>
            <Text style={styles.count}>{req.data.items.length} kafe cocok</Text>
            {req.data.items.map((it) => (
              <Hasil key={it.id} item={it} onPress={() => router.push(`/cafe/${it.id}`)} />
            ))}
          </>
        ) : (
          <EmptyState icon="cafe-outline" title="Belum ada yang cocok" text="Longgarkan satu preferensi, misalnya jam buka atau kecamatan." />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Rekomendasi" subtitle="Kafe untuk bekerja" />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Buka sampai</Text>
        <CustomInput
          icon="time-outline"
          placeholder="Contoh 21:00 (boleh dikosongkan)"
          keyboardType="numbers-and-punctuation"
          value={form.bukaSampai}
          onChangeText={set('bukaSampai')}
          error={submitted || form.bukaSampai ? errors.bukaSampai : null}
        />
        <View style={[styles.chipRow, styles.cepat]}>
          {JAM_CEPAT.map((j) => (
            <Pressable key={j} onPress={() => set('bukaSampai')(j)} style={[styles.chip, form.bukaSampai === j && styles.chipActive]}>
              <Text style={[styles.chipText, form.bukaSampai === j && styles.chipTextActive]}>{j}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Tempat duduk</Text>
        <Pilihan opsi={TEMPAT} nilai={form.outdoor} onPilih={set('outdoor')} />
        <Text style={styles.label}>WiFi</Text>
        <Pilihan opsi={WIFI} nilai={form.wifi} onPilih={set('wifi')} />

        <Text style={styles.label}>Kecamatan</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {KECAMATAN.map((k) => (
            <Pressable key={k || 'semua'} onPress={() => set('kecamatan')(k)} style={[styles.chip, form.kecamatan === k && styles.chipActive]}>
              <Text style={[styles.chipText, form.kecamatan === k && styles.chipTextActive]}>{k || 'Semua'}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.cta}>
          <Button title="Cari rekomendasi" onPress={cari} loading={req.status === 'loading' && pref !== null} />
        </View>

        <View style={styles.hasil}>{hasil}</View>
        <Text style={styles.sumber}>
          Digabung dari data kafe Veriqu (OpenStreetMap), prakiraan udara Avela, dan wilayah pengelolaan sampah FlowGanic.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16, paddingBottom: 36 },
  label: { fontWeight: '700', color: COLORS.text, marginTop: 14, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cepat: { marginTop: -4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.chip },
  chipActive: { backgroundColor: COLORS.accent },
  chipText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: COLORS.white },
  cta: { marginTop: 22 },
  hasil: { marginTop: 8 },
  count: { color: COLORS.muted, marginTop: 14, marginBottom: 6, fontSize: 12 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  pressed: { opacity: 0.85 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTitle: { flex: 1 },
  name: { ...FONTS.display, fontSize: 17, color: COLORS.text },
  addr: { marginTop: 2, color: COLORS.muted, fontSize: 13 },
  score: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.prada,
  },
  scoreNum: { color: COLORS.white, fontWeight: '800', fontSize: 17, lineHeight: 19 },
  scoreLabel: { color: COLORS.headerSub, fontSize: 9 },
  reasons: { marginTop: 10, gap: 2 },
  reason: { color: COLORS.text, fontSize: 13, lineHeight: 19 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 11, fontWeight: '600' },
  warn: {
    flexDirection: 'row', gap: 10, backgroundColor: COLORS.accentSoft, borderRadius: 14, padding: 12, marginTop: 14,
  },
  warnBody: { flex: 1, gap: 4 },
  warnText: { color: COLORS.accent, fontSize: 12.5, lineHeight: 18 },
  sumber: { marginTop: 20, color: COLORS.muted, fontSize: 11, lineHeight: 16 },
});

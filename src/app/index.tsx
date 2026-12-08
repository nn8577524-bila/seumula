import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ambilCatatan, hapusCatatan, simpanCatatan, type Catatan } from '@/lib/catatan';
import { supabaseConfigurationError } from '@/lib/supabase';

// Alert.alert tidak menampilkan tombol di web, jadi konfirmasi dibedakan per platform.
function konfirmasi(pesan: string, onYa: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(pesan)) onYa();
  } else {
    Alert.alert('Konfirmasi', pesan, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: onYa },
    ]);
  }
}

function tanggal(iso: string) {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Index() {
  const [data, setData] = useState<Catatan[]>([]);
  const [memuat, setMemuat] = useState(!supabaseConfigurationError);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState(supabaseConfigurationError ?? '');
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);

  // READ: dipanggil sekali saat layar tampil
  useEffect(() => {
    if (supabaseConfigurationError) return;
    let aktif = true;
    (async () => {
      try {
        const hasil = await ambilCatatan();
        if (aktif) setData(hasil);
      } catch (error) {
        if (aktif) setPesan('Gagal memuat: ' + (error as Error).message);
      } finally {
        if (aktif) setMemuat(false);
      }
    })();
    return () => {
      aktif = false;
    };
  }, []);

  // READ ulang setelah tambah/ubah/hapus
  const muat = useCallback(async () => {
    if (supabaseConfigurationError) return;
    try {
      setData(await ambilCatatan());
    } catch (error) {
      setPesan('Gagal memuat: ' + (error as Error).message);
    }
  }, []);

  const kosongkanForm = () => {
    setJudul('');
    setIsi('');
    setEditId(null);
  };

  // CREATE dan UPDATE
  const simpan = async () => {
    if (!judul.trim() || !isi.trim()) {
      setPesan('Judul dan isi wajib diisi.');
      return;
    }
    setMenyimpan(true);
    try {
      await simpanCatatan({ judul: judul.trim(), isi: isi.trim() }, editId);
      setPesan(editId === null ? 'Catatan ditambahkan.' : 'Catatan diperbarui.');
      kosongkanForm();
      await muat();
    } catch (error) {
      setPesan('Gagal menyimpan: ' + (error as Error).message);
    } finally {
      setMenyimpan(false);
    }
  };

  const mulaiUbah = (c: Catatan) => {
    setEditId(c.id);
    setJudul(c.judul);
    setIsi(c.isi);
    setPesan('');
  };

  // DELETE
  const hapus = (c: Catatan) =>
    konfirmasi(`Hapus catatan "${c.judul}"?`, async () => {
      try {
        await hapusCatatan(c.id);
        if (editId === c.id) kosongkanForm();
        setPesan('Catatan dihapus.');
        await muat();
      } catch (error) {
        setPesan('Gagal menghapus: ' + (error as Error).message);
      }
    });

  const form = (
    <View style={s.form}>
      <Text style={s.judul}>📝 Catatan Sederhana</Text>
      <Text style={s.subjudul}>Satu kode, jalan di HP dan browser.</Text>

      {pesan !== '' && <Text style={s.pesan}>{pesan}</Text>}

      <TextInput
        style={s.input}
        placeholder="Judul catatan"
        placeholderTextColor="#8d7f70"
        value={judul}
        onChangeText={setJudul}
        maxLength={120}
      />
      <TextInput
        style={[s.input, s.inputIsi]}
        placeholder="Isi catatan"
        placeholderTextColor="#8d7f70"
        value={isi}
        onChangeText={setIsi}
        multiline
        textAlignVertical="top"
        maxLength={5000}
      />

      <View style={s.baris}>
        <Pressable style={[s.tombol, menyimpan && s.tombolNonaktif]} onPress={simpan} disabled={menyimpan}>
          <Text style={s.teksTombol}>
            {menyimpan ? 'Menyimpan...' : editId === null ? 'Tambah' : 'Simpan perubahan'}
          </Text>
        </Pressable>
        {editId !== null && (
          <Pressable style={[s.tombol, s.abu]} onPress={kosongkanForm}>
            <Text style={s.teksTombol}>Batal</Text>
          </Pressable>
        )}
      </View>

      {memuat && <ActivityIndicator style={{ marginTop: 12 }} color="#3b5b3e" />}
    </View>
  );

  return (
    <SafeAreaView style={s.layar} edges={['top', 'left', 'right']}>
      <FlatList
        contentContainerStyle={s.konten}
        data={data}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={form}
        ListEmptyComponent={!memuat && !supabaseConfigurationError ? <Text style={s.kosong}>Belum ada catatan.</Text> : undefined}
        renderItem={({ item }) => (
          <View style={s.kartu}>
            <Text style={s.nama}>{item.judul}</Text>
            <Text style={s.isi}>{item.isi}</Text>
            <Text style={s.tanggal}>{tanggal(item.created_at)}</Text>
            <View style={s.baris}>
              <Pressable style={s.tombol} onPress={() => mulaiUbah(item)}>
                <Text style={s.teksTombol}>Ubah</Text>
              </Pressable>
              <Pressable style={[s.tombol, s.merah]} onPress={() => hapus(item)}>
                <Text style={s.teksTombol}>Hapus</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#f3f6f2' },
  konten: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  form: { marginBottom: 12 },
  judul: { fontSize: 24, fontWeight: 'bold', color: '#24402a', marginBottom: 2 },
  subjudul: { color: '#5c6b60', marginBottom: 12 },
  pesan: { backgroundColor: '#fff3cd', color: '#5c4a00', padding: 10, borderRadius: 8, marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#c3d1c6',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    marginBottom: 8,
    fontSize: 16,
    color: '#1f2a22',
  },
  inputIsi: { minHeight: 90 },
  baris: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  tombol: { backgroundColor: '#3b5b3e', paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8 },
  tombolNonaktif: { opacity: 0.6 },
  abu: { backgroundColor: '#78857c' },
  merah: { backgroundColor: '#b3261e' },
  teksTombol: { color: '#fff', fontWeight: '600' },
  kartu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#dfe8e1',
  },
  nama: { fontSize: 18, fontWeight: 'bold', color: '#24402a' },
  isi: { color: '#3b463e', marginTop: 4, lineHeight: 21 },
  tanggal: { color: '#8a968e', fontSize: 12, marginTop: 8 },
  kosong: { textAlign: 'center', color: '#6b776e', marginTop: 16 },
});

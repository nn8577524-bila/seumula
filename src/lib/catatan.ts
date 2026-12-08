import { supabase } from './supabase';

export type Catatan = { id: number; judul: string; isi: string; created_at: string };
export type IsiCatatan = Pick<Catatan, 'judul' | 'isi'>;

function client() {
  if (!supabase) throw new Error('Koneksi Supabase belum tersedia.');
  return supabase;
}

// PostgREST mengembalikan PGRST116 saat tidak ada baris yang terkena aksi
// (paling sering karena policy RLS belum mengizinkan update/delete).
function pesanError(error: { code?: string; message: string }, aksi: 'ubah' | 'hapus') {
  if (error.code === 'PGRST116') {
    return new Error(`Data tidak ${aksi === 'ubah' ? 'berubah' : 'terhapus'}. Periksa policy RLS di Supabase.`);
  }
  return new Error(error.message);
}

export async function ambilCatatan(): Promise<Catatan[]> {
  const { data, error } = await client()
    .from('catatan')
    .select('id, judul, isi, created_at')
    .order('id', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function simpanCatatan(isi: IsiCatatan, id: number | null) {
  const query = id === null
    ? client().from('catatan').insert(isi)
    : client().from('catatan').update(isi).eq('id', id);
  const { data, error } = await query.select('id').single();
  if (error) throw pesanError(error, 'ubah');
  if (!data || (Array.isArray(data) && data.length === 0)) {
    throw new Error('Data tidak berubah. Periksa policy RLS di Supabase.');
  }
}

export async function hapusCatatan(id: number) {
  const { data, error } = await client().from('catatan').delete().eq('id', id).select('id').single();
  if (error) throw pesanError(error, 'hapus');
  if (!data || (Array.isArray(data) && data.length === 0)) {
    throw new Error('Data tidak terhapus. Periksa policy RLS di Supabase.');
  }
}

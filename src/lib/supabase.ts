import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

function configurationError(): string | null {
  if (!url || !key) return 'Koneksi database belum diatur. Isi .env.local sesuai README, lalu restart Expo.';
  try {
    if (new URL(url).protocol !== 'https:') return 'URL Supabase harus menggunakan https://.';
  } catch {
    return 'URL Supabase tidak valid. Periksa .env.local.';
  }
  if (key.startsWith('sb_secret_')) return 'Gunakan publishable key, bukan secret key Supabase.';
  if (!key.startsWith('sb_publishable_')) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1]));
      if (payload.role !== 'anon') return 'Legacy key harus memiliki role anon.';
    } catch {
      return 'Gunakan publishable key atau legacy anon key yang valid.';
    }
  }
  return null;
}

export const supabaseConfigurationError = configurationError();
export const supabase = !supabaseConfigurationError && url && key
  ? createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;

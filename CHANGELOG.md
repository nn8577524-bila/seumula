# Changelog

Semua perubahan penting pada proyek ini dicatat di berkas ini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [1.0.0] - 2026-12-08

### Ditambahkan

- Aplikasi Catatan Sederhana berbasis Expo (React Native) yang berjalan di HP dan browser.
- Operasi CRUD ke tabel `catatan` di Supabase: tambah, lihat, ubah, dan hapus.
- Validasi input, indikator pemuatan, pesan hasil, dan konfirmasi hapus per platform.
- Validasi konfigurasi `.env.local` agar kesalahan kunci menampilkan pesan yang jelas.
- Skrip SQL `supabase/migrations/001_catatan.sql` (tabel, RLS, policy latihan, data awal).
- Konfigurasi deploy statis: `vercel.json`, `netlify.toml`, `public/_redirects`.

### Catatan

- Policy RLS pada versi ini terbuka untuk latihan. Jangan menyimpan data pribadi.
- Panduan kerja tim Windows/Linux dan troubleshooting tersedia di `README.md`.

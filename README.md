# Catatan Sederhana

Aplikasi CRUD lintas platform untuk praktikum **Konsep dan Pengembangan Aplikasi Web dan Mobile**.
Satu basis kode React Native (Expo), berjalan di HP lewat Expo Go sekaligus di browser, dengan
data tersimpan di Supabase, lalu dideploy sebagai web statis ke Vercel dan Netlify.

## Fitur

- Tambah, lihat, ubah, dan hapus catatan (judul, isi, waktu dibuat).
- Validasi input dan pesan error yang jelas.
- Konfirmasi hapus yang menyesuaikan platform (`window.confirm` di web, `Alert` di HP).
- Peringatan ramah jika `.env.local` belum diisi, alih-alih halaman putih.

## Prasyarat

| Kebutuhan | Cara cek | Jika belum ada |
| --- | --- | --- |
| Node.js LTS | `node -v` (minimal 20) | unduh dari nodejs.org |
| npm | `npm -v` | ikut terpasang bersama Node.js |
| Git | `git --version` | unduh dari git-scm.com |
| VS Code | buka aplikasinya | code.visualstudio.com |
| Expo Go di HP | buka aplikasinya | Play Store / App Store |
| Akun Supabase | login supabase.com | daftar gratis |

> **Windows (PowerShell):** bila `npm`/`npx` ditolak dengan pesan *running scripts is disabled*,
> jalankan sekali `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, lalu buka terminal baru.
> Gunakan terminal bawaan VS Code (menu **Terminal → New Terminal**).

## 1. Menjalankan proyek

```bash
git clone https://github.com/masrulhadi/seumula.git
cd seumula
npm install
```

Salin `.env.example` menjadi `.env.local`, lalu isi dua nilainya (lihat langkah Supabase):

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

Jalankan:

```bash
npx expo start -c
```

- **HP:** buka Expo Go → *Scan QR code* → arahkan ke QR di terminal.
- **Browser:** tekan `w` di terminal.
- HP dan laptop harus berada di Wi-Fi/hotspot yang sama. Jika jaringan kampus memblokir,
  pakai `npx expo start --tunnel`.

## 2. Menyiapkan Supabase

1. Buat project baru di [supabase.com](https://supabase.com) (region terdekat, mis. Singapore).
2. Buka **SQL Editor**, tempel seluruh isi [`supabase/migrations/001_catatan.sql`](supabase/migrations/001_catatan.sql), lalu **Run**.
   Skrip ini membuat tabel `catatan`, mengaktifkan RLS, menambah policy latihan, dan mengisi 3 data awal.
3. Buka **Project Settings → API Keys**. Salin **Project URL** dan **Publishable key**
   (`sb_publishable_...`). Project lama bisa memakai **anon key** dari tab *Legacy API Keys*.

> ⚠️ Hanya gunakan *publishable/anon key* di aplikasi. Jangan pernah memakai atau mengunggah
> *secret key* / `service_role` key.
>
> ⚠️ Policy pada skrip ini **terbuka untuk semua orang** dan hanya untuk latihan. Jangan
> menyimpan data pribadi. Pembatasan per pengguna dibahas pada materi keamanan/autentikasi.

## 3. Struktur proyek

```
src/
  app/
    _layout.tsx    layout Expo Router (Stack)
    index.tsx      layar utama: form + daftar catatan
  lib/
    supabase.ts    pembuatan klien Supabase + validasi konfigurasi
    catatan.ts     fungsi CRUD (ambil/simpan/hapus)
supabase/
  migrations/
    001_catatan.sql  skema tabel, RLS, policy, data awal
public/
  _redirects       routing SPA untuk Netlify
vercel.json        konfigurasi build Vercel
netlify.toml       konfigurasi build Netlify
```

## 4. Build dan deploy

Build lokal (wajib berhasil sebelum deploy):

```bash
npm run build:web      # menghasilkan dist/index.html
npx expo serve         # pratinjau produksi di http://localhost:8081
```

### Vercel

1. Login Vercel dengan GitHub → **Add New… → Project** → import repo ini.
2. **Framework Preset: Other**, Root Directory `./`. Build Command dan Output Directory
   terisi otomatis dari `vercel.json` (`npm run build:web`, `dist`).
3. Tambahkan environment variable `EXPO_PUBLIC_SUPABASE_URL` dan
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (centang semua environment) → **Deploy**.
4. Push ke `main` = **Production**; push ke branch lain / Pull Request = **Preview**.
   Alamat Preview bisa meminta login Vercel karena fitur Deployment Protection.

### Netlify

1. **Add new site → Import an existing project** → pilih repo ini.
2. Build command `npm run build:web` dan publish directory `dist` terisi dari `netlify.toml`.
3. Tambahkan dua environment variable yang sama → **Deploy**.

> Jika environment variable diubah setelah build, lakukan **Redeploy** (Vercel) atau
> **Clear cache and deploy site** (Netlify). Nilai variabel hanya berlaku untuk build baru.

## 5. Kerja tim (Windows + Linux/macOS)

Repo ini sudah memakai `.gitattributes` agar perbedaan line ending Windows (CRLF) dan
Linux (LF) tidak memicu konflik palsu. Semua anggota memakai `package-lock.json` yang sama,
jadi **jangan edit `package.json` manual** — gunakan `npx expo install <paket>` lalu commit lockfile.

Alur branch per tugas:

```bash
git checkout main
git pull
git checkout -b fitur/nama-tugas
# ...kerjakan perubahan...
git add .
git commit -m "Tambah fitur ..."
git pull --rebase origin main
git push -u origin fitur/nama-tugas
```

Buka **Pull Request** ke `main` di GitHub → cek deployment **Preview** di Vercel →
setelah disetujui, **Merge** → Vercel membangun **Production**.

Aturan singkat:

- Jangan push langsung ke `main`.
- Jangan pernah commit `.env.local` (sudah di-`.gitignore`).
- Bagikan URL dan publishable key Supabase lewat chat, bukan lewat repo.
- Satu project Supabase, satu situs Vercel, dan satu situs Netlify untuk seluruh kelompok.

## 6. Troubleshooting

| Gejala | Penyebab umum | Solusi |
| --- | --- | --- |
| Alamat Vercel 404 `NOT_FOUND` | `web.output` masih `server`, atau output bukan `dist` | pastikan `app.json` memakai `"output": "single"`, jalankan `npm run build:web`, cek `dist/index.html` |
| Halaman tampil, data kosong | environment variable salah/kosong | cek nama & nilai variabel, lalu Redeploy |
| `permission denied for table catatan` | `grant` belum dijalankan | jalankan ulang SQL di `supabase/migrations/001_catatan.sql` |
| Ubah/Hapus tidak berefek | policy update/delete belum ada | jalankan ulang SQL, lalu cek Table Editor |
| QR tidak tersambung | beda jaringan / Wi-Fi kampus memblokir | pakai hotspot yang sama atau `npx expo start --tunnel` |
| Build Vercel gagal karena versi Node | Node Vercel terlalu lama | **Settings → Build and Deployment → Node.js Version** ke 22.x, lalu Redeploy |
| Project Supabase tidak merespons | project gratis dijeda otomatis | aktifkan kembali dari dashboard Supabase |

Cara membaca error build: buka deployment yang gagal → **Build Logs** → gulir ke baris merah
pertama, lalu salin pesannya saat bertanya.

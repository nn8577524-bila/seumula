-- Jalankan sekali di SQL Editor pada proyek Supabase baru.
begin;

create table public.catatan (
  id bigint generated always as identity primary key,
  judul text not null check (char_length(trim(judul)) between 1 and 120),
  isi text not null check (char_length(trim(isi)) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.catatan enable row level security;

-- Khusus praktikum: seluruh pengguna anonim dapat mengakses semua catatan.
-- Jangan simpan informasi pribadi. Autentikasi/per-user policy adalah tahap lanjutan.
create policy "latihan baca" on public.catatan for select to anon using (true);
create policy "latihan tambah" on public.catatan for insert to anon with check (true);
create policy "latihan ubah" on public.catatan for update to anon using (true) with check (true);
create policy "latihan hapus" on public.catatan for delete to anon using (true);

grant usage on schema public to anon;
grant select, insert, update, delete on public.catatan to anon;
grant usage, select on sequence public.catatan_id_seq to anon;

insert into public.catatan (judul, isi) values
  ('Belanja', 'Susu, telur, roti, dan buah.'),
  ('Tugas Kuliah', 'Kumpulkan laporan praktikum dan uji aplikasi di HP.'),
  ('Ide Proyek', 'Buat aplikasi catatan bersama menggunakan Expo dan Supabase.');

commit;

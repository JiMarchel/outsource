# Absensi OS — Sistem Kehadiran Karyawan Outsourcing

Aplikasi web sederhana untuk mencatat absensi (masuk/pulang) karyawan outsourcing berdasarkan **lokasi penempatan (site)**. Absensi masuk dan pulang dicatat otomatis memakai jam **WIB (Asia/Jakarta)**, dan seluruh data disimpan di database **Turso (libSQL/SQLite)**.

Cocok dipakai oleh admin/koordinator lapangan yang perlu mencatat kehadiran harian, melihat rekap per tanggal dan per site, serta mendata karyawan baru.

---

## Daftar Isi

- [Fitur](#fitur)
- [Cara Pakai Aplikasi](#cara-pakai-aplikasi)
- [Tech Stack dan Alasannya](#tech-stack-dan-alasannya)
- [Persiapan (Prasyarat)](#persiapan-prasyarat)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Environment Variables](#environment-variables)
- [API](#api)
- [Skema Database](#skema-database)
- [Struktur Proyek](#struktur-proyek)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)

---

## Fitur

- **Ringkasan hari ini** — total karyawan, jumlah yang sudah absen masuk, yang sedang bertugas, dan yang sudah absen pulang.
- **Catat absensi** — pilih site lalu pilih karyawan, klik **Absen Masuk** atau **Absen Pulang**. Tanggal dan jam diisi otomatis oleh server (bukan dari jam browser).
- **Validasi absensi** — tidak bisa absen masuk dua kali dalam sehari, tidak bisa absen pulang sebelum absen masuk, dan tidak bisa absen pulang dua kali. Setiap absensi juga menyimpan **snapshot site** saat itu, jadi riwayat lama tidak berubah jika karyawan dipindah site.
- **Riwayat & rekap** — filter berdasarkan tanggal dan site, dengan rekap jumlah catatan, yang masih bertugas, dan yang sudah pulang. Tampil sebagai tabel di desktop dan kartu di mobile.
- **Data karyawan** — daftar karyawan per site, filter site, dan form tambah karyawan baru (ID, nama, site, jabatan).
- **Jam WIB langsung** di header, plus **mode terang/gelap** (tombol di kanan atas).
- **Responsif** dan memakai komponen aksesibel (label, fokus, status alert) dari shadcn/ui.

---

## Cara Pakai Aplikasi

### 1. Mencatat absen masuk

1. Buka halaman utama aplikasi.
2. Pada kartu **Catat Absensi Hari Ini**, pilih **Lokasi penempatan** (atau biarkan "Semua site").
3. Pilih **Karyawan** dari dropdown. Dropdown menampilkan status singkat: `Belum absen`, `Sudah masuk`, atau `Selesai`.
4. Periksa ringkasan karyawan (nama, ID, site, jabatan, status). Tombol **Absen Masuk** hanya aktif jika karyawan belum absen hari ini.
5. Klik **Absen Masuk**. Jam masuk dicatat otomatis dan notifikasi sukses muncul di bawah tombol.

### 2. Mencatat absen pulang

1. Pilih karyawan yang sama seperti di atas.
2. Tombol **Absen Pulang** aktif hanya jika karyawan sudah absen masuk dan belum absen pulang.
3. Klik **Absen Pulang**. Status berubah menjadi `Selesai · jam masuk – jam pulang`.

### 3. Melihat riwayat dan rekap

- Pada kartu **Riwayat & Rekap Absensi**, isi **Tanggal** untuk memfilter satu hari, atau pilih **Lokasi (site)**.
- Tombol **Hari ini** langsung memfilter ke tanggal berjalan; tombol **Reset** mengembalikan filter ke semua data.
- Kolom **Status** menampilkan `Bertugas` (belum pulang) atau `Selesai` beserta durasi kerja.
- Di layar kecil, riwayat otomatis berubah menjadi daftar kartu.

### 4. Menambah karyawan baru

1. Pada kartu **Data Karyawan Outsourcing**, klik **Tambah**.
2. Isi **ID Karyawan** (contoh `OS-009`, otomatis diubah ke huruf besar), **Nama Lengkap**, **Lokasi (Site)**, dan **Jabatan** (opsional, default `Staff Operasional`).
3. Klik **Simpan karyawan**. ID yang sudah terdaftar akan ditolak dengan pesan error.
4. Klik **Pilih untuk absen** pada kartu karyawan untuk langsung memilihnya di panel absensi.

### 5. Mengubah tema

Klik tombol bulan/matahari di kanan atas header untuk beralih antara mode terang dan gelap.

> **Catatan:** tanggal absensi mengikuti zona waktu `Asia/Jakarta`, bukan jam perangkat pengguna. Satu karyawan hanya boleh punya satu catatan per hari (dijaga oleh constraint `UNIQUE(employee_id, attendance_date)`).

---

## Tech Stack dan Alasannya

| Teknologi | Dipakai untuk | Alasan dipilih |
| --- | --- | --- |
| **Next.js 16 (App Router)** | Framework utama: halaman, server component, route handler API | Satu proyek untuk UI dan backend, jadi tidak perlu server terpisah. Halaman utama dirender di server (`force-dynamic`) sehingga data absensi terbaru langsung tersedia tanpa loading awal di klien. Route handler (`app/api/*`) dipakai untuk mutasi dan refresh data. |
| **React 19 + TypeScript** | Komponen UI dan tipe data | Tipe data bersama (`lib/types.ts`) dipakai baik oleh server maupun klien, sehingga bentuk respons API dan props komponen konsisten dan kesalahan terdeteksi saat `typecheck`. |
| **Turbopack** (bawaan Next 16) | Bundler dev dan build | Sudah menjadi default Next.js versi ini: startup dev cepat dan hot reload stabil tanpa konfigurasi tambahan. |
| **Tailwind CSS v4** | Styling | Utility-first membuat tampilan konsisten dan cepat diubah tanpa file CSS terpisah; konfigurasi berbasis CSS (`app/globals.css`) lebih ringkas di v4. |
| **shadcn/ui (gaya `base-luma`) + Base UI** | Button, Card, Select, Input, Table, Badge, Alert, Label | Komponen disalin ke dalam repo (`components/ui`), jadi bebas diubah dan tidak terikat versi library. Dasarnya Base UI sehingga aksesibilitas (fokus, keyboard, ARIA) sudah ditangani. Gaya `base-luma` dipilih agar tampilan netral dan bersih, sesuai kebutuhan aplikasi internal. |
| **lucide-react** | Ikon | Ikon SVG ringan dan konsisten, tanpa aset gambar tambahan. |
| **next-themes** | Mode terang/gelap | Menangani preferensi tema; dipadukan dengan `suppressHydrationWarning` di root layout dan render tombol yang aman dari perbedaan server/klien. |
| **Turso (libSQL/SQLite)** | Database | SQLite tetap mudah dipahami (SQL biasa, skema sederhana), tetapi Turso menyediakannya sebagai layanan terkelola yang bisa diakses lewat HTTP. Cocok untuk aplikasi absensi berskala kecil–menengah: tanpa server database yang harus dirawat, latensi rendah, dan kuota gratis yang cukup untuk pengembangan. |
| **`@libsql/client`** | Driver database | Driver resmi Turso. Proyek ini sengaja memakai varian **`@libsql/client/web`** (murni HTTP, tanpa native binding) agar tidak bergantung pada binary `libsql` saat dijalankan dengan Bun/Turbopack. |
| **Bun** | Package manager dan runtime dev | Instalasi dependensi dan eksekusi script jauh lebih cepat. Proyek memakai `bun.lock`; perintah `npm`/`pnpm` juga bisa dipakai, tetapi lihat catatan di [Troubleshooting](#troubleshooting). |
| **ESLint + Prettier** | Lint dan format | Menjaga gaya kode seragam (`eslint-config-next`, `prettier-plugin-tailwindcss` untuk merapikan urutan class). |

**Kenapa tidak ada library validasi seperti Zod?** Kebutuhan validasi di sini masih sederhana (field wajib, ID unik, status absensi), sehingga dicek langsung di `lib/db.ts` agar tidak menambah dependensi. Jika nanti ada lebih banyak form/endpoint, Zod layak ditambahkan.

**Kenapa tidak ada state management global?** Semua state UI hanya dipakai di satu halaman, jadi cukup `useState` di `components/attendance-dashboard.tsx` dan data disegarkan lewat `fetch` ke API. Ini menghindari kompleksitas yang tidak perlu.

---

## Persiapan (Prasyarat)

- **Bun** (disarankan, proyek dikembangkan dengan Bun 1.4) atau Node.js 20+.
- **Database Turso**. Jika belum punya:

  ```bash
  # Install Turso CLI (macOS/Linux)
  curl -sSfL https://get.tur.so/install.sh | bash

  turso auth signup          # atau: turso auth login
  turso db create absensi-os # buat database baru
  turso db show absensi-os --url        # salin sebagai TURSO_DATABASE_URL
  turso db tokens create absensi-os     # salin sebagai TURSO_AUTH_TOKEN
  ```

  Database juga bisa dibuat lewat dashboard [turso.tech](https://turso.tech).

> Skema tabel dan data contoh (8 karyawan) **dibuat otomatis** saat aplikasi pertama kali mengakses database — tidak perlu migrasi manual.

---

## Menjalankan Proyek

```bash
# 1. Install dependensi
bun install

# 2. Buat file .env dan isi kredensial Turso (lihat bagian Environment Variables)
#    TURSO_DATABASE_URL=libsql://...
#    TURSO_AUTH_TOKEN=...

# 3. Jalankan development server
bun dev
```

Buka [http://localhost:3000](http://localhost:3000).

Build produksi:

```bash
bun run build
bun start
```

---

## Environment Variables

Buat file `.env` di root proyek:

```env
TURSO_DATABASE_URL=libsql://nama-database-org.turso.io
TURSO_AUTH_TOKEN=token-rahasia-dari-turso
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `TURSO_DATABASE_URL` | Ya | URL database Turso (`libsql://...`). |
| `TURSO_AUTH_TOKEN` | Ya untuk database remote | Token akses Turso. |

Jika koneksi gagal, halaman utama menampilkan pesan error "Koneksi Database Turso Bermasalah" beserta petunjuk pengecekan variabel di atas.

---

## API

Dipakai oleh UI, dan bisa juga dipanggil langsung.

### `GET /api/attendance`

Mengembalikan data dashboard: status absensi hari ini untuk semua karyawan, daftar site, dan riwayat absensi.

Query opsional:

- `date` — `YYYY-MM-DD`, memfilter riwayat ke tanggal tertentu.
- `site` — nama site, memfilter riwayat berdasarkan site.

```bash
curl "http://localhost:3000/api/attendance?date=2026-12-08&site=Site%20Jakarta%20Pusat"
```

### `POST /api/attendance`

Mencatat absensi masuk atau pulang.

```bash
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"OS-001","action":"check_in"}'
```

`action`: `check_in` atau `check_out`.

Status respons: `201` (absen masuk berhasil), `200` (absen pulang berhasil), `400` (input tidak valid / belum absen masuk), `404` (karyawan tidak ditemukan), `409` (sudah absen pada hari yang sama), `500` (kesalahan server/database).

### `POST /api/employees`

Menambah karyawan baru.

```bash
curl -X POST http://localhost:3000/api/employees \
  -H "Content-Type: application/json" \
  -d '{"id":"OS-009","name":"Rani Saputra","site":"Site Jakarta Pusat","role":"Security Officer"}'
```

Respons `201` jika berhasil, `409` jika ID sudah terdaftar, `400` jika field wajib kosong.

---

## Skema Database

Dibuat otomatis oleh `ensureInitialized()` di `lib/db.ts`.

```sql
CREATE TABLE employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  site TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Staff Operasional',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE attendances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id TEXT NOT NULL,
  attendance_date TEXT NOT NULL,        -- YYYY-MM-DD (WIB)
  check_in_time TEXT NOT NULL,          -- HH:mm:ss (WIB)
  check_out_time TEXT,                  -- NULL jika belum pulang
  site_snapshot TEXT NOT NULL,          -- site saat absensi dicatat
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE(employee_id, attendance_date)
);
```

Catatan desain:

- `UNIQUE(employee_id, attendance_date)` mencegah absen ganda di hari yang sama, bahkan jika dua permintaan datang bersamaan.
- `site_snapshot` menyimpan site pada saat absensi, sehingga laporan historis tetap benar meski data karyawan berubah.
- Tanggal dan jam disimpan sebagai teks `YYYY-MM-DD` / `HH:mm:ss` karena SQLite tidak punya tipe tanggal khusus (konvensi Date ISO).
- Indeks pada `attendance_date` dan `site_snapshot` mempercepat filter riwayat.

---

## Struktur Proyek

```
app/
  layout.tsx              # Root layout, font, ThemeProvider, metadata
  page.tsx                # Halaman utama (server component, force-dynamic)
  icon.svg                # Favicon
  globals.css             # Tailwind v4 + token warna shadcn
  api/
    attendance/route.ts   # GET (data dashboard) & POST (absen masuk/pulang)
    employees/route.ts    # POST (tambah karyawan)
components/
  attendance-dashboard.tsx # State utama halaman, ringkasan statistik, header
  attendance-panel.tsx     # Form absensi (Select site & karyawan, tombol)
  attendance-history.tsx   # Filter + tabel/kartu riwayat
  employee-directory.tsx   # Daftar karyawan + form tambah
  live-clock.tsx           # Jam WIB + toggle tema
  theme-provider.tsx       # Wrapper next-themes
  ui/                      # Komponen shadcn/ui (button, card, select, table, ...)
lib/
  db.ts                    # Akses Turso, inisialisasi skema, query & mutasi
  time.ts                  # Helper tanggal/jam WIB, format tanggal & durasi
  types.ts                 # Tipe data bersama
  utils.ts                 # Helper cn() untuk class Tailwind
```

---

## Scripts

| Perintah | Fungsi |
| --- | --- |
| `bun dev` | Menjalankan development server (Turbopack). |
| `bun run build` | Build produksi. |
| `bun start` | Menjalankan hasil build produksi. |
| `bun run typecheck` | Cek tipe TypeScript (`tsc --noEmit`). |
| `bun run lint` | Menjalankan ESLint. |
| `bun run format` | Merapikan format dengan Prettier. |
| `bunx --bun shadcn@latest add <komponen>` | Menambah komponen shadcn/ui baru. |

---

## Troubleshooting

### `Failed to load external module @libsql/client-<hash>`

Ini terjadi saat `bun dev` dipakai dengan Turbopack. Turbopack menganggap `@libsql/client` sebagai paket eksternal (karena ada di daftar `serverExternalPackages` bawaan Next.js), lalu me-resolve-nya lewat nama ber-hash dan symlink di `.next/dev/node_modules`. Node bisa me-resolve nama tersebut, Bun belum.

Proyek ini sudah menanganinya dengan dua hal:

1. `transpilePackages: ["@libsql/client"]` di `next.config.ts` — memaksa paket di-bundle, bukan dieksternalkan.
2. Import dari **`@libsql/client/web`** di `lib/db.ts` — varian HTTP tanpa native binding `libsql`, sehingga tidak ada binary yang perlu dimuat.

Jika tetap muncul, hapus cache lalu jalankan ulang:

```bash
rm -rf .next
bun dev
```

### Halaman menampilkan "Koneksi Database Turso Bermasalah"

- Pastikan `.env` berisi `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` yang valid.
- Cek database masih aktif: `turso db list`.
- Pastikan token belum dicabut: buat token baru dengan `turso db tokens create <nama-db>`.

### Ingin memakai database lokal (`file:...`)

Varian `@libsql/client/web` **tidak mendukung** URL `file:` maupun embedded replica. Untuk database remote Turso (keperluan proyek ini) aman. Jika butuh file lokal, jalankan aplikasi dengan Node.js LTS dan ganti import di `lib/db.ts` menjadi `@libsql/client` biasa.

### Format tanggal di input menampilkan `mm/dd/yyyy`

Itu mengikuti locale browser, bukan kode aplikasi. Nilai yang dikirim tetap `YYYY-MM-DD` sesuai standar HTML `<input type="date">`.

---

## Lisensi

Proyek internal. Tidak ada lisensi open source yang dideklarasikan.

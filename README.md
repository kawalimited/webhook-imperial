# IMPERIAL WEBHOOK MANAGER

**ONE DASHBOARD. EIGHT CHANNELS. FULL CONTROL.**

Dashboard administrator internal untuk mengelola pengiriman pesan Discord Webhook ke **8 channel berbeda** milik komunitas Minecraft **IMPERIAL HARDCORE**. Dibangun dengan **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** tanpa database eksternal.

## Fitur Utama

- **Autentikasi Admin Tunggal** — Diverifikasi di backend menggunakan `ADMIN_PASSWORD` + `SESSION_SECRET`, cookie `HttpOnly` (`Secure` di production, `SameSite=Lax`), masa berlaku 24 jam, rate limiting percobaan login, dan proteksi CSRF Origin.
- **Dashboard 8 Channel** — Menampilkan statistik nyata (`Total Channel` & `Terkonfigurasi`) dan grid 2 kolom menuju 8 halaman terpisah.
- **8 Webhook Independen (Server-Only)** — URL webhook hanya dibaca dari Environment Variables di backend dan tidak pernah dikirim ke browser. Status hanya menampilkan `CONFIGURED` atau `NOT CONFIGURED`.
- **Flexible Embed Builder** — Tambah beberapa `Title`, `Description`, `Field`, `Author`, `Footer`, `Thumbnail`, `Main Image`, `Timestamp`, hingga maksimal **10 Embed** per pesan. Dilengkapi **drag & drop** dan tombol panah atas/bawah (ramah layar sentuh Android).
  - *Pemetaan Discord API Valid:* Title pertama menjadi `embed.title`, sedangkan Title ke-2 dst otomatis disusun berurutan sebagai sub-heading tebal (`**...**`) di dalam deskripsi agar tetap valid dengan batas resmi Discord.
- **Text Message Mode** — Mendukung Discord Markdown (`**bold**`, `*italic*`, `__underline__`, `~~strikethrough~~`, `` `code` ``, link, dan mention).
- **Live Preview Real-Time** — Pratinjau menyerupai pesan Discord yang teroptimasi agar tidak lag saat mengetik.
- **Mention Manager Aman** — Kontrol `@everyone`, `@here`, dan Role Mention (validasi Discord Role ID 17–20 digit) menggunakan `allowed_mentions` agar tidak memicu ping massal tanpa izin.
- **Upload Gambar Langsung** — Upload dari HP atau PC via `multipart/form-data` tanpa layanan penyimpanan eksternal. Dilengkapi validasi MIME type, batas ukuran 8 MB, dan pengecekan *magic bytes* file gambar di backend.
- **Custom Username & Avatar** — Hanya berlaku untuk pesan yang dikirim (tidak mengubah webhook permanen).
- **Konfirmasi & Proteksi Double Submit** — Dialog konfirmasi wajib sebelum mengirim, tombol dinonaktifkan selama request, timeout 12 detik, penanganan rate limit Discord, tanpa auto-retry duplikat.
- **Tanpa Database & Tanpa Riwayat** — Tidak menyimpan log pesan, riwayat draft, atau riwayat webhook.

## Pemetaan 8 Channel & Environment Variables

| Halaman | Channel Discord | Environment Variable |
| :--- | :--- | :--- |
| `/announcement` | `#announcement` | `WEBHOOK_ANNOUNCEMENT` |
| `/rules` | `#rules` | `WEBHOOK_RULES` |
| `/daftar` | `#daftar` | `WEBHOOK_DAFTAR` |
| `/ip-server` | `#ip-server` | `WEBHOOK_IP_SERVER` |
| `/whatsapp` | `#whatsapp` | `WEBHOOK_WHATSAPP` |
| `/tiktok` | `#tiktok` | `WEBHOOK_TIKTOK` |
| `/event-totem` | `#event-totem` | `WEBHOOK_EVENT_TOTEM` |
| `/event-build` | `#event-build` | `WEBHOOK_EVENT_BUILD` |

Environment Variables wajib untuk login admin:

- `ADMIN_PASSWORD` — Password tunggal untuk login ke dashboard.
- `SESSION_SECRET` — Kunci acak minimal 16 karakter (disarankan 32+ karakter) untuk menandatangani cookie sesi.

> **Penting:** Jangan mengisi URL webhook contoh palsu di production. Setiap variable harus diisi URL asli dari pengaturan Discord masing-masing channel. Jika satu variable dikosongkan, hanya channel tersebut yang berstatus `NOT CONFIGURED`.

## Menggunakan Logo Asli IMPERIAL

Website akan otomatis memuat file **`public/logo.png`** jika tersedia. Jika file tersebut belum ditambahkan, website menampilkan monogram tipografi `I` bertema Dark Imperial secara otomatis.

- Cukup letakkan file logo resmi Imperial Hardcore dengan nama `logo.png` ke dalam folder `public/`.

---

## 1. Cara Install & Menjalankan Development Server (PC / Termux)

1. Ekstrak file ZIP project ini lalu buka folder `imperial-webhook-manager`.
2. Jalankan perintah instalasi:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
4. Isi `ADMIN_PASSWORD`, `SESSION_SECRET`, dan minimal satu `WEBHOOK_*` di `.env.local`.
5. Jalankan development server:
   ```bash
   npm run dev
   ```
6. Buka browser ke `http://localhost:3000`.

## 2. Cara Membuat Discord Webhook

1. Buka aplikasi Discord (HP atau PC).
2. Masuk ke server **IMPERIAL HARDCORE** (pastikan Anda memiliki izin *Manage Webhooks*).
3. Pilih channel tujuan (misalnya `#announcement`) → klik ikon **Edit Channel** (gerigi).
4. Pilih menu **Integrations** → **Webhooks** → **New Webhook**.
5. Beri nama webhook (contoh: `Imperial Announcement`), lalu klik **Copy Webhook URL**.
6. Ulangi langkah 3–5 untuk kedelapan channel agar masing-masing punya URL webhook sendiri.

> **Keamanan:** Jangan pernah membagikan URL webhook ke chat publik atau meng-upload file `.env.local` ke GitHub.

## 3. Cara Deploy ke GitHub (Bisa dari HP / PC)

### Melalui Browser HP (Mode Situs Desktop) / PC:
1. Login ke [GitHub](https://github.com) lalu buat repository baru (**Private** sangat disarankan).
2. Ekstrak file ZIP di HP (gunakan **ZArchiver** / File Manager) — pastikan folder `node_modules` dan `.env.local` **tidak** ikut di-upload.
3. Di repository GitHub, klik **Add file** → **Upload files**, lalu pilih semua file dan folder project (kecuali `node_modules` dan `.env.local`).
4. Klik **Commit changes**.

*(Jika memakai Termux / Git CLI di PC)*:
```bash
git init
git add .
git commit -m "Initial commit: Imperial Webhook Manager"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

## 4. Cara Menghubungkan GitHub ke Vercel

1. Login ke [Vercel](https://vercel.com) (bisa lewat browser HP dengan mode Situs Desktop).
2. Klik **Add New...** → **Project**.
3. Pilih repository GitHub `imperial-webhook-manager` lalu klik **Import**.
4. Framework Preset akan otomatis terdeteksi sebagai **Next.js**.
5. Jangan langsung deploy dulu — buka bagian **Environment Variables** terlebih dahulu.

## 5. Cara Menambahkan Environment Variables di Vercel

Tambahkan satu per satu nama dan nilai berikut di bagian **Environment Variables** (centang *Production*, *Preview*, *Development* sesuai kebutuhan):

```env
ADMIN_PASSWORD=password_admin_anda
SESSION_SECRET=string_acak_panjang_minimal_32_karakter

WEBHOOK_ANNOUNCEMENT=https://discord.com/api/webhooks/...
WEBHOOK_RULES=https://discord.com/api/webhooks/...
WEBHOOK_DAFTAR=https://discord.com/api/webhooks/...
WEBHOOK_IP_SERVER=https://discord.com/api/webhooks/...
WEBHOOK_WHATSAPP=https://discord.com/api/webhooks/...
WEBHOOK_TIKTOK=https://discord.com/api/webhooks/...
WEBHOOK_EVENT_TOTEM=https://discord.com/api/webhooks/...
WEBHOOK_EVENT_BUILD=https://discord.com/api/webhooks/...
```

Setelah selesai, klik **Deploy**.

## 6. Cara Melakukan Redeploy di Vercel

Setiap kali Anda mengubah Environment Variables, Anda **wajib** melakukan redeploy agar perubahan terbaca:

1. Buka dashboard project di Vercel → tab **Deployments**.
2. Pada deployment paling atas, klik ikon titik tiga (**...**).
3. Pilih **Redeploy** → konfirmasi **Redeploy**.

## 7. Cara Mengganti Password Admin

1. Buka Vercel → project Anda → **Settings** → **Environment Variables**.
2. Cari `ADMIN_PASSWORD` → klik **Edit** → masukkan password baru → **Save**.
3. *(Opsional namun disarankan)* Ganti juga `SESSION_SECRET` agar semua sesi login lama otomatis keluar.
4. Lakukan **Redeploy** pada tab **Deployments**.

## 8. Cara Mengganti Webhook Setiap Channel

1. Buat atau salin URL Discord Webhook baru dari channel yang ingin diganti.
2. Buka Vercel → **Settings** → **Environment Variables**.
3. Cari variable channel terkait (misalnya `WEBHOOK_EVENT_TOTEM`).
4. Klik **Edit** → tempel URL webhook baru → **Save**.
5. Lakukan **Redeploy** agar webhook baru aktif.

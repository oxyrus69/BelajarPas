# BelajarPas — Kuis Gaya Belajar

Aplikasi kuis gaya belajar untuk siswa SMA dan mahasiswa. Dibangun dengan **SvelteKit**.
Hasil disimpan di **localStorage** perangkat pengguna (tanpa database, tanpa server data).

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://127.0.0.1:5173`.

Halaman:

- `/` — landing page
- `/kuis` — 8 pertanyaan, form, dan hasil
- `/riwayat` — riwayat hasil yang tersimpan di browser ini

Build produksi:

```bash
npm run build
npm run preview
```

## Deploy ke Vercel

Build memakai `@sveltejs/adapter-static` dan semua halaman di-prerender ke folder `build/`.
Jadi Vercel hanya menyajikan file statis: tanpa server, tanpa fungsi.

1. Buka [vercel.com/new](https://vercel.com/new), lalu pilih repositori `BelajarPas`.
2. Preset framework: **Other**. Build command `npm run build`, output `build`.
   (Sudah ditulis di `vercel.json`, jadi biasanya terisi otomatis.)
3. Di **Settings → Environment Variables**, tambah `VITE_META_PIXEL_ID` bila sudah punya Pixel.
4. Deploy, lalu uji halaman `/`, `/kuis`, dan `/riwayat` di domain Vercel.

Kalau nanti butuh render di server, ganti ke `@sveltejs/adapter-vercel` dan set `prerender = false`
di `src/routes/+layout.ts`. Di Windows, build adapter Vercel butuh izin symlink (Developer Mode).

Lewat CLI:

```bash
npx vercel
npx vercel --prod
```

Folder `.vercel` (hasil build lokal) tidak ikut di-commit.

## Meta Pixel

1. Salin `.env.example` menjadi `.env`.
2. Isi `VITE_META_PIXEL_ID` dengan ID Pixel (angka saja).
3. Muat ulang aplikasi.

Tanpa ID, semua event tetap jalan lewat stub aman dan hanya muncul di console browser.
Set variabel yang sama di Vercel saat deploy.

Event yang dikirim:

| Event | Kapan |
| --- | --- |
| `PageView` | setiap halaman dimuat |
| `ViewContent` | tombol "Mulai kuis" ditekan |
| `Lead` | nama & email berhasil disimpan |
| `CompleteRegistration` | halaman hasil tampil |
| `QuizResult` (custom) | bersamaan hasil, berisi `gaya_belajar` dan skor |

## UTM

Parameter `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`,
serta `fbclid`/`gclid` diambil dari URL saat kunjungan pertama.
Data disimpan 90 hari di localStorage (first-touch) dan ikut dikirim pada event `Lead`.

Contoh: `https://situsmu.com/?utm_source=instagram&utm_medium=social&utm_campaign=kuis-gaya-belajar`

## Data

Lead disimpan di localStorage dengan kunci `belajarpas.leads.v1` (maksimal 200 entri).
Lihat di DevTools → Application → Local Storage, atau buka halaman `/riwayat`.
Tombol **Hapus riwayat** di halaman itu membersihkan data dari perangkat.

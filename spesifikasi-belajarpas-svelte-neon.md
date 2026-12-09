# Spesifikasi Build — BelajarPas (Kuis Gaya Belajar)
### Dokumen arahan untuk membangun aplikasi Tes Keahlian LKP Grafologi Indonesia (Bagian 3A + 3B)

Dokumen ini adalah dokumen spesifikasi (blueprint) aplikasi BelajarPas. Serahkan dokumen ini utuh ke model AI coding yang akan membangun aplikasinya — isinya sudah lengkap: fitur, alur, isi kuis, logika penilaian, skema database, sampai prompt utama siap tempel di bagian akhir.

Keputusan teknologi (dari Tri): **framework Svelte (SvelteKit)** + **database Neon (PostgreSQL serverless)** + deploy **Vercel**.

---

## 1. Gambaran produk

- **Nama:** BelajarPas — Kuis Gaya Belajar
- **Target pengguna:** siswa SMA dan mahasiswa
- **Fungsi:** pengguna menjawab 8 pertanyaan, mengisi nama & email, lalu mendapat hasil gaya belajar dominan — **visual**, **auditori**, atau **kinestetik** — beserta tips belajar singkat.
- **Sifat:** satu proyek SvelteKit yang sama berisi landing page (halaman utama) + aplikasi kuis. Bahasa antarmuka: Bahasa Indonesia. Mobile-first (mayoritas pengunjung dari HP).

## 2. Alur pengguna

1. Pengunjung membuka **landing page** → membaca headline & manfaat → menekan tombol **"Mulai Kuis Gratis"**.
2. **Kuis:** 8 pertanyaan, satu pertanyaan per layar, ada indikator progres (mis. "Soal 3 dari 8" + progress bar), tombol kembali ke soal sebelumnya.
3. Setelah soal ke-8: **formulir nama & email** (validasi sederhana: nama tidak kosong, format email benar). Data tersimpan ke database Neon.
4. **Halaman hasil:** gaya dominan + penjelasan singkat + rincian skor ketiga gaya (batang/bar) + 5 tips belajar sesuai gaya + tombol "Ulangi Kuis" dan "Bagikan Hasil" (opsional).
5. Bila skor dua gaya sama tertinggi: tampilkan sebagai **gaya kombinasi** (mis. "Visual–Auditori") dengan penjelasan gabungan dan tips dari kedua gaya.

## 3. Landing page (halaman utama `/`)

Urutan bagian:

1. **Hero:** headline "Kenali Gaya Belajarmu dalam 2 Menit" + subheadline "Jawab 8 pertanyaan singkat, isi nama dan email, lalu lihat apakah kamu tipe visual, auditori, atau kinestetik — lengkap dengan tips belajar yang cocok untukmu." + tombol CTA "Mulai Kuis Gratis".
2. **Masalah:** banyak siswa belajar dengan cara yang sama untuk semua pelajaran, padahal setiap orang menyerap informasi dengan cara berbeda — belajar terasa berat dan hasil kurang maksimal.
3. **Manfaat:** (a) tahu gaya belajar dominan dengan cepat & gratis; (b) tips belajar konkret sesuai gaya; (c) tanpa membuat akun — cukup nama & email; (d) bisa dari HP kapan saja.
4. **Cara kerja:** 3 langkah — Jawab 8 pertanyaan → Isi nama & email → Lihat hasil & tips.
5. **Tiga kartu gaya belajar:** ringkasan Visual / Auditori / Kinestetik.
6. **CTA penutup** + tombol yang sama.
7. **Tombol sticky di bawah layar (khusus tampilan HP)** berisi CTA yang sama selama pengunjung masih di landing page.

## 4. Bank pertanyaan (8 soal × 3 pilihan)

Setiap pilihan mewakili satu gaya: **V** = visual, **A** = auditori, **K** = kinestetik. **Urutan pilihan harus diacak** tampilannya di layar (jangan selalu V-A-K).

| # | Pertanyaan | Pilihan V | Pilihan A | Pilihan K |
|---|---|---|---|---|
| 1 | Saat belajar materi baru, cara apa yang paling membantumu paham? | Melihat gambar, diagram, atau video | Mendengarkan penjelasan guru/podcast | Langsung mencoba mempraktikkannya |
| 2 | Apa yang paling mudah kamu ingat dari pelajaran minggu lalu? | Tampilan slide dan catatan di papan tulis | Kata-kata dan penjelasan gurunya | Kegiatan atau praktik yang dilakukan di kelas |
| 3 | Saat menghafal, kamu biasanya… | Membaca ulang catatan dan memberi warna/stabilo | Mengucapkan dengan suara keras berulang-ulang | Berjalan mondar-mandir sambil menghafal |
| 4 | Di waktu luang, kegiatan apa yang paling kamu sukai? | Menonton film atau membaca komik/buku bergambar | Mendengarkan musik atau podcast | Olahraga atau membuat sesuatu dengan tangan |
| 5 | Kalau tersesat di tempat baru, apa yang kamu lakukan? | Membuka peta dan melihat rute gambarnya | Bertanya arah ke orang sekitar | Langsung berjalan mencoba-coba sampai ketemu |
| 6 | Saat guru menjelaskan tanpa alat bantu, kamu… | Membayangkan gambarnya di kepala | Fokus mendengarkan setiap kata | Sulit diam, ingin cepat praktik |
| 7 | Catatan belajarmu biasanya terlihat seperti apa? | Rapi, penuh coretan, warna, dan diagram | Sedikit catatan, lebih suka merekam/mendengar ulang | Banyak singkatan dan contoh soal latihan |
| 8 | Ujian besok dan kamu baru mulai belajar. Strategimu? | Membuat rangkuman visual/mind map | Berdiskusi atau menjelaskan ke teman | Mengerjakan banyak latihan soal langsung |

## 5. Logika penilaian

- Setiap jawaban menambah 1 poin ke gaya yang dipilih. Total 8 poin terdistribusi ke 3 gaya.
- Gaya dengan poin tertinggi = gaya dominan.
- Seri di posisi tertinggi (dua gaya sama) → hasil **kombinasi** kedua gaya itu; seri tiga arah → tampilkan gaya pertama dari yang seri dengan catatan "cenderung campuran" (kasus langka; tangani secara eksplisit di kode, jangan error).
- Halaman hasil menampilkan rincian skor ketiga gaya (angka + batang proporsional).

## 6. Konten hasil

**Visual** — "Kamu menyerap informasi paling baik lewat apa yang kamu lihat: gambar, warna, diagram, dan tulisan."
Tips: (1) Buat mind map/rangkuman bergambar untuk tiap bab. (2) Gunakan stabilo warna berbeda per kategori penting. (3) Tonton video pembelajaran sebelum membaca teks panjang. (4) Tempel catatan kecil di tempat yang sering kamu lihat. (5) Ubah rumus/daftar menjadi tabel atau diagram.

**Auditori** — "Kamu menyerap informasi paling baik lewat apa yang kamu dengar: penjelasan, diskusi, dan suara."
Tips: (1) Rekam penjelasan guru (dengan izin) dan dengarkan ulang. (2) Jelaskan kembali materi dengan suaramu sendiri, seolah mengajar. (3) Belajar kelompok dan berdiskusi. (4) Baca materi dengan suara keras. (5) Ubah poin penting menjadi jingle/irama sederhana.

**Kinestetik** — "Kamu menyerap informasi paling baik lewat praktik dan gerakan: mencoba langsung, bukan hanya membaca."
Tips: (1) Perbanyak latihan soal dan praktik, bukan membaca ulang. (2) Belajar dengan jeda gerak singkat tiap 20–25 menit. (3) Gunakan alat peraga atau simulasi saat mempelajari konsep. (4) Berjalan sambil menghafal. (5) Buat proyek kecil dari materi yang dipelajari.

Untuk hasil kombinasi: gabungkan paragraf penjelasan kedua gaya dan tampilkan 3 tips dari gaya pertama + 2 tips dari gaya kedua.

## 7. Database Neon

Satu tabel cukup. Skema SQL (jalankan di SQL Editor Neon):

```sql
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  gaya_dominan VARCHAR(30) NOT NULL,
  skor_visual SMALLINT NOT NULL,
  skor_auditori SMALLINT NOT NULL,
  skor_kinestetik SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

- Koneksi dari SvelteKit memakai paket `@neondatabase/serverless` dan environment variable `DATABASE_URL` (jangan pernah menulis string koneksi langsung di kode).
- Simpan data lewat endpoint server SvelteKit (mis. `src/routes/api/submit/+server.ts`) yang dipanggil formulir sebelum halaman hasil ditampilkan. Validasi di server juga (nama wajib, format email).
- Tidak perlu login/admin panel. Data cukup tersimpan; tidak ditampilkan ke publik.

## 8. Struktur proyek (acuan)

```
/                → landing page (bagian 3 di dokumen ini)
/kuis            → alur kuis (soal → formulir → hasil) sebagai state di satu halaman juga boleh
/api/submit      → endpoint simpan leads ke Neon
```

State kuis boleh dikelola di sisi klien (Svelte store/variabel reaktif) tanpa route terpisah per soal.

## 9. Titik tracking (simulasi — sesuai rancangan di dokumen tugas Bagian 2)

Tidak ada ID Pixel asli; cukup pasang fungsi pemicu (stub `fbq(...)` yang aman bila `fbq` belum ada) atau komentar penanda di titik-titik ini:

- `PageView` — saat landing page dimuat.
- `ViewContent` — saat tombol "Mulai Kuis" ditekan / soal pertama tampil.
- `Lead` — saat formulir nama & email berhasil tersimpan.
- `CompleteRegistration` — saat halaman hasil tampil.
- `QuizResult` (custom) — bersamaan dengan hasil, parameter `gaya_belajar` (tanpa data pribadi).

## 10. Desain

- Mobile-first, satu kolom, tombol besar (min. 48px tinggi), huruf mudah dibaca, kontras jelas.
- Skema warna bebas tapi konsisten dan terasa "belajar & anak muda"; hindari tampilan default template.
- Satu pertanyaan per layar dengan transisi halus; progress bar selalu terlihat selama kuis.
- Halaman ringan: tanpa library UI berat; CSS bawaan Svelte saja cukup.

## 11. Deploy

1. Push proyek ke GitHub.
2. Hubungkan repo ke **Vercel**, set environment variable `DATABASE_URL` dari Neon.
3. Deploy → uji versi live di HP: kerjakan kuis 3 kali dengan pola jawaban berbeda sampai ketiga gaya (visual, auditori, kinestetik) muncul; periksa data masuk di tabel `leads` Neon.

## 12. Prompt utama (siap tempel ke model AI coding)

> Bangun aplikasi web "BelajarPas — Kuis Gaya Belajar" memakai SvelteKit dan database Neon (PostgreSQL serverless, paket @neondatabase/serverless, koneksi lewat env DATABASE_URL). Target pengguna siswa SMA dan mahasiswa; Bahasa Indonesia; mobile-first.
>
> Struktur: (1) Landing page berisi hero dengan headline "Kenali Gaya Belajarmu dalam 2 Menit", bagian masalah, manfaat, cara kerja 3 langkah, tiga kartu gaya belajar, CTA "Mulai Kuis Gratis" (juga sebagai tombol sticky di bawah layar pada tampilan HP). (2) Kuis 8 pertanyaan — bank pertanyaan dan pemetaan jawabannya mengikuti dokumen spesifikasi yang saya berikan — satu pertanyaan per layar, progress bar, tombol kembali, urutan pilihan diacak. (3) Setelah soal terakhir, formulir nama & email dengan validasi, tersimpan ke tabel `leads` Neon lewat endpoint server /api/submit. (4) Halaman hasil: gaya dominan (skor tertinggi; seri dua gaya = gaya kombinasi), penjelasan, rincian skor ketiga gaya dalam bentuk batang, dan 5 tips sesuai gaya (konten mengikuti spesifikasi). Tambahkan tombol ulangi kuis.
>
> Kerjakan bertahap: skema database dan endpoint dulu, lalu landing page, lalu alur kuis, lalu halaman hasil. Di setiap tahap, jelaskan singkat apa yang kamu buat dan bagaimana cara mengujinya.

*(Lampirkan dokumen ini bersama prompt di atas — bank pertanyaan, konten hasil, dan skema tabel ada di bagian 4, 6, dan 7.)*

## 13. Checklist penerimaan (sesuai yang dinilai penguji)

- [ ] Kuis tepat 8 pertanyaan, satu per layar, progress jelas
- [ ] Formulir nama & email muncul SEBELUM hasil, tersimpan di Neon
- [ ] Hasil benar untuk ketiga pola (uji: semua jawaban V → Visual; semua A → Auditori; semua K → Kinestetik) dan seri tertangani
- [ ] Halaman hasil: nama gaya + penjelasan + rincian skor + 5 tips
- [ ] Landing page lengkap (headline, masalah, manfaat, cara kerja, CTA) dan enak dibuka di HP
- [ ] Versi live bisa dibuka (tautan Vercel) — tautan ini yang ditempel ke dokumen tugas Bagian 3A, 3B, dan tabel Bagian 4
- [ ] Ambil 2–3 tangkapan layar: landing page, tengah kuis, halaman hasil — untuk dilampirkan di dokumen tugas

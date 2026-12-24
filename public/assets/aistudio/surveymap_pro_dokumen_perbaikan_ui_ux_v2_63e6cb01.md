# Dokumen Perbaikan UI/UX v2.0 — SurveyMap Pro

**Versi dokumen:** 2.0 (Arsitektur Adaptif & Polesan Akhir)  
**Tanggal:** 9 Desember 2026  
**Repository:** [pijakbumi/SurveyMap-Pro-Versi-Baru](https://github.com/pijakbumi/SurveyMap-Pro-Versi-Baru)  
**Ruang lingkup:** Transisi Mode Konversi ke *Calculator-First* dengan peta opsional (*on-demand*), pengayaan UX konversi, serta penyelesaian sisa temuan audit UI/UX.

## 1. Ringkasan Eksekutif

Implementasi pada repositori `SurveyMap-Pro-Versi-Baru` telah berhasil menerapkan fondasi antarmuka datar (*Swiss-grid*), palet **Navy / Blue / Teal / Slate / Light** di atas latar putih bersih, pemisahan tipografi **IBM Plex Sans** dan **IBM Plex Mono**, navigasi tunggal desktop/mobile, serta perbaikan bug utama pada mode **Hitung Luas Bidang**.

Langkah penyempurnaan berikutnya berfokus pada **kesesuaian alur kerja per mode (*Task-Driven Adaptive Layout*)**:

- **Mode Konversi Koordinat → *Calculator-First* (Peta Opsional):** Fokus utama adalah kecepatan input, perbandingan angka, dan salin hasil. Peta tidak perlu tampil permanen secara default; pengguna membukanya hanya saat butuh verifikasi visual atau mengambil titik dari peta.
- **Mode Hitung Luas Bidang → *Map-First* (Peta Utama):** Fokus utama adalah digitasi poligon dan inspeksi spasial, sehingga peta tetap mendominasi kanvas sejak awal.

## 2. Sisa Temuan Audit yang Wajib Diselesaikan

| Prioritas | Area | Masalah Saat Ini | Perbaikan Wajib | Berkas Terdampak |
| :--- | :--- | :--- | :--- | :--- |
| **Tinggi** | Tinggi Viewport Mobile | Wrapper utama memakai `h-[calc(100vh-48px-60px)] lg:h-screen`, padahal tidak ada top bar `48px` di `< lg` (`SidebarNav` memakai `hidden lg:flex`), sehingga menyisakan celah kosong `48px`. | Ubah menjadi `h-[calc(100vh-60px)] lg:h-screen` (atau `flex-1 min-h-0` dalam container `h-screen flex flex-col`). | `src/App.tsx` |
| **Sedang** | Kontras Teks Mikro | `#647786` di atas `#FFFFFF` memiliki rasio ~4,45:1 (sedikit di bawah WCAG AA 4,5:1) pada ukuran `10px–11px`. | Gunakan `#556775` (~5,6:1) untuk teks sekunder kecil atau naikkan ukuran minimum ke `12px`. | `src/components/Footer.tsx`, `src/components/SidebarNav.tsx` |
| **Sedang** | Target Sentuh Lapangan | Tombol kontrol peta, tombol tutup modal (`w-9 h-9` / `36px`), dan tautan `Footer` (`11px` tanpa padding) masih di bawah rekomendasi sentuh `40–44px`. | Naikkan tombol aksi & kontrol peta ke `w-10 h-10` atau `w-11 h-11` (`40–44px`) terutama pada `< lg`, serta tambah padding vertikal pada tautan `Footer`. | `src/components/MapComponent.tsx`, `src/components/SupportModal.tsx`, `src/components/Footer.tsx` |
| **Rendah** | Kebersihan Kode | `HeaderPro.tsx` sudah tidak terpakai; `LocationCardDirectory.tsx` hanya diimpor `MapComponent.tsx` untuk tipe `SurveyLocationItem` dan konstanta `PRESET_SURVEY_LOCATIONS`. | Hapus `HeaderPro.tsx`. Pindahkan tipe/konstanta yang dibutuhkan ke `src/types/survey.ts` (atau `src/data/presets.ts`), perbarui impor di `MapComponent.tsx`, lalu hapus `LocationCardDirectory.tsx`. | `src/components/` |

## 3. Spesifikasi Tata Letak Adaptif (*Calculator-First* vs *Map-First*)

### 3.1 Mode Konversi Koordinat (Default: Peta Tertutup)

- **Desktop (`lg+`):**
  - Saat peta **tertutup (default)**, ruang kerja utama menampilkan tata letak datar **2 kolom sejajar** (`max-w-5xl` atau penuh dengan padding lega) di atas `#FFFFFF` dengan pemisah garis tipis `1px` (`#DDE4EA`):
    - **Kolom Kiri (~48%):** `01 / Input Koordinat` (tab garis bawah `WGS84 | DMS | UTM | TM-3°`, form input, *Smart Paste*, tombol primer **Hitung**) diikuti `03 / Riwayat Titik`.
    - **Kolom Kanan (~52%):** `02 / Hasil Transformasi` dalam tata letak ledger datar (sorotan kiri `3px #168C86` + latar `#F2F5F7` untuk **TM-3° BPN**, diikuti baris **UTM**, **WGS84**, dan **DMS** dengan angka `IBM Plex Mono` yang lega tanpa *scroll* vertikal).
  - **Toggle Peta Opsional:** Sediakan tombol **`Tampilkan Peta`** (status default nonaktif) di kanan atas header halaman konversi, serta tombol kontekstual **`Lihat di Peta`** pada area hasil dan setiap baris riwayat.
  - Saat peta **dibuka**, panel peta muncul di sisi kanan (~42–45% lebar layar), kolom konversi otomatis merapat menjadi 1 kolom *scrollable* di kiri, dan peta langsung memusatkan titik aktif (*flyTo*).
  - **Efisiensi Lapangan (*Lazy-Mount*):** Jangan me-*mount* komponen `MapComponent` pada mode Konversi selama `showConvertMap === false`, sehingga tidak ada unduhan tile basemap yang memboroskan kuota atau melambatkan pemuatan saat pengguna hanya melakukan konversi angka (*offline-friendly*).
- **Seluler (`< lg`):**
  - Halaman **Konversi** tampil sebagai satu kolom bersih (Input → Hasil → Riwayat) tanpa memaksa blok peta tampil permanen.
  - Sediakan tombol aksi **`Plot / Ambil dari Peta`** yang membuka peta *full-screen* (dengan tombol tutup/kembali jelas) saat pengguna ingin memilih titik secara visual atau mengecek posisi di basemap.

### 3.2 Mode Hitung Luas Bidang (Tetap *Map-First*)

- Peta langsung terbuka penuh sebagai area kerja utama dengan panel digitasi ramping di kiri (`390px–410px`) pada desktop, dan peralihan mulus antara panel digitasi & peta penuh melalui `MobileBottomNav` pada seluler.
- Pastikan tombol `Batalkan Digitasi` tetap nonaktif saat `0` titik, *empty state* sesuai tombol aktual, dan `isolate` tetap terpasang pada kanvas peta.

## 4. Peningkatan UX Khusus Halaman Konversi

1. **Smart Paste (Tempel Cepat):**
   - Sediakan kolom opsional *Tempel Cepat* (atau deteksi otomatis pada event `onPaste` di input pertama) yang mampu memecah string koordinat dari WhatsApp, GPS, atau Excel (dipisahkan koma, spasi, atau tab—misal `-7.782921, 110.367085` atau `295634.16 639344.25`) langsung ke kedua field koordinat.
2. **Format Salin Siap Kerja (CAD vs Excel):**
   - Pada aksi salin TM-3° BPN dan UTM, pertahankan tombol salin cepat dan tambahkan pilihan pemisah ringkas: **Koma** (`X, Y` untuk CAD/CSV) atau **Tab** (`X\tY` agar langsung masuk 2 kolom saat ditempel ke Excel/Google Sheets).
3. **Transparansi Zona TM-3° BPN:**
   - Tampilkan label status singkat di samping zona (misal `Otomatis dari bujur` vs `Dikunci manual`) agar pengguna lapangan langsung menyadari zona yang dipakai dan terhindar dari kesalahan proyeksi BPN.
4. **Indikator Kesiapan Offline:**
   - Tampilkan catatan halus di footer/baris status bahwa perhitungan koordinat berjalan lokal di perangkat (*offline-ready*), sementara koneksi internet hanya diperlukan ketika membuka basemap peta.

## 5. Sistem Desain Final (Konsisten, Tanpa Tumpukan Card)

| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| Background Utama | `#FFFFFF` | Latar halaman, rel navigasi, panel inspektor, modal |
| Light Surface | `#F2F5F7` | Latar baris sorotan TM-3°/Luas, grid peta, hover halus |
| Navy | `#142B3B` | Teks utama, brand mark, tombol sekunder gelap |
| Blue | `#245B78` | Aksen utama, tombol primer, tab aktif, garis indikator kiri `3px` |
| Teal | `#168C86` | Sorotan kiri hasil utama TM-3°/Luas, badge zona, indikator status aktif |
| Slate (Normal) | `#647786` | Label teknis standar (`>= 12px`) |
| Slate (Mikro AA) | `#556775` | Teks sekunder kecil (`11px–12px`) agar tetap `>= 4.5:1` di atas `#FFFFFF` |
| Hairline Border | `#DDE4EA` | Pemisah antar bagian (`1px`) tanpa kotak card bersarang |
| UI Font | `IBM Plex Sans` | Navigasi, judul, label, tombol, deskripsi, modal |
| Technical Font | `IBM Plex Mono` | Koordinat X/Y, lat/lon, DMS, zona, luas, keliling, jarak, azimuth (`tabular-nums slashed-zero`) |

## 6. Batasan Teknis (*Hard Guardrails*)

- **Jangan mengubah logika/rumus GIS** di `src/utils/coordinateMath.ts`, `dxfGenerator.ts`, `shpExporter.ts`, dan `reportGenerator.ts`.
- **Jangan mengubah struktur atau key `localStorage`**, format ekspor PDF/DXF/SHP, maupun konfigurasi CRS, tile URL, dan algoritma snapping Leaflet.
- **Jangan melakukan rewrite total** terhadap `src/App.tsx` atau `src/components/MapComponent.tsx` dalam satu langkah; lakukan perubahan terarah per fase.

## 7. Rencana Eksekusi Bertahap (Stop-Gate)

- **Fase A (Bug & Polesan Audit):** Perbaiki tinggi viewport mobile (`h-[calc(100vh-60px)]`), kontras teks mikro (`#556775`), target sentuh `40–44px`, verifikasi `Escape` pada modal ekspor, serta bersihkan `HeaderPro.tsx` dan ekstraksi data `LocationCardDirectory.tsx`.
- **Fase B (Arsitektur Adaptif Mode Konversi):** Ubah mode Konversi menjadi *Calculator-First* 2 kolom sejajar di desktop dengan tombol `Tampilkan Peta` (*default tertutup*, *lazy-mount*), tombol kontekstual `Lihat di Peta` pada hasil & riwayat, serta alur *Plot / Ambil dari Peta* di mobile.
- **Fase C (Pengayaan UX Konversi & Validasi):** Tambahkan *Smart Paste*, opsi format salin Tab (Excel) vs Koma (CAD), indikator status Zona TM-3° (Otomatis/Manual), lalu jalankan `tsc` / `npm run build` dan uji viewport `360×800`, `390×844`, `768×1024`, `1366×768`, dan `1440×900`.

## 8. Prompt Pengantar untuk Google AI Studio

Lampirkan berkas Markdown ini ke Google AI Studio, lalu kirim prompt pengantar berikut:

```text
Saya melampirkan dokumen spesifikasi perbaikan UI/UX terbaru (`SurveyMap_Pro_Dokumen_Perbaikan_UI_UX_v2.md`) untuk proyek SurveyMap Pro.

Tolong pelajari dokumen tersebut dan terapkan perubahannya secara bertahap mengikuti aturan keras (jangan mengubah rumus geodesi, utilitas ekspor SHP/DXF/PDF, atau key localStorage).

Fokus utama pembaruan kali ini:
1. Membereskan sisa temuan audit (bug tinggi viewport mobile, kontras teks mikro WCAG AA, target sentuh 40–44px, dan pembersihan dead code).
2. Mengubah halaman Konversi Koordinat menjadi layout Calculator-First (2 kolom datar di desktop) dengan peta yang bersifat opsional / on-demand (lazy-mount, default tertutup) sambil mempertahankan mode Hitung Luas Bidang tetap Map-First.
3. Menambahkan peningkatan UX konversi (Smart Paste, pilihan format salin Excel/CAD, dan indikator status Zona TM-3°).

ATURAN EKSEKUSI (STOP-GATE):
Mulai dengan inspeksi singkat terhadap file terdampak, lalu kerjakan HANYA FASE A terlebih dahulu. Setelah Fase A selesai, jalankan pengecekan TypeScript & build, laporkan daftar file yang diubah, lalu BERHENTI dan tunggu konfirmasi saya sebelum lanjut ke Fase B.
```

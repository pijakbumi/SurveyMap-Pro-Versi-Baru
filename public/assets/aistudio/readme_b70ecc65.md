# SurveyMap Pro

Aplikasi web untuk konversi koordinat (WGS84, DMS, UTM, TM-3° BPN) dan perhitungan luas bidang tanah secara langsung di browser.

**Akses langsung:** [surveymappro.web.id](https://www.google.com/search?q=https%3A%2F%2Fsurveymappro.web.id)

## Fitur Utama

- **Konversi Koordinat Tunggal:** Transformasi antar sistem WGS84 Desimal (DD), Geografis DMS, UTM, dan TM-3° (DGN95, `k0 = 0.9999`) dengan deteksi zona otomatis maupun manual, tempel cepat (WhatsApp/GPS/Excel), riwayat titik lokal, serta opsi salin format CAD (koma) dan Excel (tab).
- **Konversi Batch:** Proses banyak titik sekaligus melalui teks atau unggah file CSV/TXT dalam tampilan tabel penuh dengan opsi pratinjau peta, serta ekspor hasil ke **CSV** dan **DXF**.
- **Hitung Luas Bidang:** Digitasi poligon langsung di peta maupun input koordinat manual/impor, lengkap dengan perhitungan luas (m² dan Ha), keliling, panjang tiap sisi, dan penyimpanan lokal.
- **Ekspor Laporan PDF:** Menghasilkan laporan bidang berformat A4 yang memuat sketsa poligon, legenda, daftar koordinat titik (4 angka desimal), ringkasan geometri, dan catatan batasan teknis.
- **Berjalan Lokal di Perangkat:** Seluruh perhitungan geodetik, pembuatan DXF, dan penyusunan PDF diproses di sisi klien (*client-side*). Koneksi internet hanya dibutuhkan untuk memuat peta dasar (*basemap*).

## Teknologi

- React & TypeScript
- Vite
- Tailwind CSS v4
- Leaflet
- jsPDF & html2canvas
- Lucide React

## Menjalankan Secara Lokal

```bash
git clone https://github.com/pijakbumi/SurveyMap-Pro-Versi-Baru.git
cd SurveyMap-Pro-Versi-Baru
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
```

## Catatan Teknis

Hasil konversi koordinat dan perhitungan luas bidang dari aplikasi ini bersifat alat bantu kerja lapangan, estimasi awal, atau studi akademik. Untuk keperluan pendaftaran tanah resmi, batas kepemilikan, atau dokumen hukum, tetap lakukan pengukuran terestris sesuai ketentuan teknis yang berlaku.

## Kredit

Dikembangkan oleh **Pijak Bumi** ([@pijak.bumi\_](https://www.google.com/search?q=https%3A%2F%2Finstagram.com%2Fpijak.bumi_)).

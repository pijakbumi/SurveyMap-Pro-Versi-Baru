export interface SurveyLocationItem {
  id: string;
  name: string;
  category: 'BIDANG' | 'KONVERSI' | 'BATCH' | 'BENCHMARK' | 'FAVORIT';
  categoryLabel: string;
  lat: number;
  lon: number;
  address?: string;
  description?: string;
  luasSqm?: number;
  luasHa?: number;
  utmZone?: string;
  tm3Zone?: string;
  rating?: number;
  visits?: number;
  tags: string[];
  isFavorite?: boolean;
  dateAdded?: string;
  details?: Record<string, any>;
}

export const PRESET_SURVEY_LOCATIONS: SurveyLocationItem[] = [
  {
    id: 'bm-bantul-01',
    name: 'Kantor Pertanahan Kab. Bantul',
    category: 'BENCHMARK',
    categoryLabel: 'Titik Kontrol Survei',
    lat: -7.885494,
    lon: 110.332192,
    address: 'Jl. Ringinharjo No.1, Bantul, D.I. Yogyakarta',
    description: 'Pusat layanan pemetaan geospasial dan sertifikasi tanah wilayah Bantul.',
    utmZone: '49S',
    tm3Zone: '49.1',
    rating: 4.8,
    visits: 128,
    tags: ['TM-3 Subzona 49.1', 'UTM 49S', 'Pusat Survei', 'Presisi Tinggi'],
    isFavorite: true,
    dateAdded: '2026-03-15',
  },
  {
    id: 'bm-tugu-jogja',
    name: 'Tugu Pal Putih Yogyakarta',
    category: 'BENCHMARK',
    categoryLabel: 'Titik Kontrol Geodesi',
    lat: -7.782889,
    lon: 110.367083,
    address: 'Gowongan, Jetis, Kota Yogyakarta, DIY',
    description: 'Monumen sumbu filosofis Yogyakarta sekaligus titik kontrol pengukuran kadastral DIY.',
    utmZone: '49S',
    tm3Zone: '49.1',
    rating: 4.9,
    visits: 342,
    tags: ['Sumbu Filosofis', 'TM-3 49.1', 'Orde 1', 'Benchmark Utama'],
    isFavorite: true,
    dateAdded: '2026-02-10',
  },
  {
    id: 'bm-monas-jkt',
    name: 'Monas (Monumen Nasional) Jakarta',
    category: 'BENCHMARK',
    categoryLabel: 'Datum Nasional',
    lat: -6.175392,
    lon: 106.827153,
    address: 'Gambir, Jakarta Pusat, DKI Jakarta',
    description: 'Titik nol geodesi ibu kota dan referensi jaring kontrol geodesi nasional.',
    utmZone: '48S',
    tm3Zone: '48.2',
    rating: 4.9,
    visits: 512,
    tags: ['Datum Nasional', 'TM-3 48.2', 'UTM 48S', 'JKG Nasional'],
    isFavorite: false,
    dateAdded: '2026-01-20',
  },
];

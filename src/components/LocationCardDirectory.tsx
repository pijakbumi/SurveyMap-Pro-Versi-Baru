import React, { useState, useMemo } from 'react';
import { 
  GeographicCoord, 
  BidangTanah, 
  ConversionHistoryItem, 
  BatchCoordinateItem 
} from '../types';
import { 
  Globe, 
  Layers, 
  MapPin, 
  Search, 
  ArrowUpDown, 
  Heart, 
  Copy, 
  Check, 
  ExternalLink, 
  Eye, 
  Maximize2, 
  SlidersHorizontal,
  Compass,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
  Ruler,
  Navigation,
  Sparkles,
  Map as MapIcon
} from 'lucide-react';
import { convertFromGeo } from '../utils/coordinateMath';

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

// Indonesian Geodetic Benchmarks & Landmarks for GIS Reference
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
    dateAdded: '2026-03-15'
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
    dateAdded: '2026-02-10'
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
    tags: ['Datum Nasional', 'TM-3 48.2', 'UTM 48S', 'JKG BIG'],
    isFavorite: false,
    dateAdded: '2026-01-20'
  },
  {
    id: 'bm-ikn-nol',
    name: 'Titik Nol Nusantara (IKN)',
    category: 'BENCHMARK',
    categoryLabel: 'Geodetic Zero IKN',
    lat: -0.970667,
    lon: 116.709333,
    address: 'Sepaku, Penajam Paser Utara, Kalimantan Timur',
    description: 'Pusat geodetik koordinat referensi pembangunan Ibu Kota Nusantara.',
    utmZone: '50S',
    tm3Zone: '50.1',
    rating: 4.7,
    visits: 215,
    tags: ['IKN Nusantara', 'TM-3 50.1', 'UTM 50S', 'Prioritas Nasional'],
    isFavorite: true,
    dateAdded: '2026-04-01'
  },
  {
    id: 'bm-km0-sabang',
    name: 'Tugu Nol Kilometer Sabang',
    category: 'BENCHMARK',
    categoryLabel: 'Batas Geospasial Barat',
    lat: 5.898694,
    lon: 95.305389,
    address: 'Iboih, Sukakarya, Kota Sabang, Aceh',
    description: 'Titik batas geospasial paling barat kepulauan Indonesia pada sistem WGS84 UTM Zone 46N.',
    utmZone: '46N',
    tm3Zone: '46.1',
    rating: 4.6,
    visits: 97,
    tags: ['Zona 46N', 'TM-3 46.1', 'Batas Barat', 'Datum WGS84'],
    isFavorite: false,
    dateAdded: '2026-01-05'
  },
  {
    id: 'bm-merapi-triangulasi',
    name: 'Titik Triangulasi Puncak Merapi',
    category: 'BENCHMARK',
    categoryLabel: 'Titik Kontrol Orde 0',
    lat: -7.540722,
    lon: 110.445778,
    address: 'Sleman, D.I. Yogyakarta & Boyolali, Jawa Tengah',
    description: 'Pilar triangulasi bersejarah geodesi Jawa dan pemantauan deformasi vulkanik.',
    utmZone: '49S',
    tm3Zone: '49.1',
    rating: 4.5,
    visits: 84,
    tags: ['Orde 0', 'Elevasi Tinggi', 'TM-3 49.1', 'Geodinamika'],
    isFavorite: false,
    dateAdded: '2026-03-22'
  },
  {
    id: 'bm-surabaya-jembatan-merah',
    name: 'Titik Kontrol Geodesi Surabaya',
    category: 'BENCHMARK',
    categoryLabel: 'Titik Kadastral Kota',
    lat: -7.235556,
    lon: 112.738056,
    address: 'Krembangan, Kota Surabaya, Jawa Timur',
    description: 'Pilar geodesi kerangka dasar pemetaan tanah wilayah Surabaya Utara.',
    utmZone: '49S',
    tm3Zone: '49.2',
    rating: 4.4,
    visits: 140,
    tags: ['TM-3 49.2', 'UTM 49S', 'Kadastral Perkotaan', 'Surabaya'],
    isFavorite: false,
    dateAdded: '2026-02-18'
  }
];

interface LocationCardDirectoryProps {
  polygons?: BidangTanah[];
  historyList?: ConversionHistoryItem[];
  batchList?: BatchCoordinateItem[];
  activeCoord: GeographicCoord | null;
  onSelectLocation: (lat: number, lon: number, name?: string) => void;
  onSelectPolygon?: (id: string) => void;
  onHighlightCard?: (item: SurveyLocationItem | null) => void;
  selectedCardItem?: SurveyLocationItem | null;
  displayMode?: 'SIDEBAR' | 'CAROUSEL' | 'BOTH';
}

export default function LocationCardDirectory({
  polygons = [],
  historyList = [],
  batchList = [],
  activeCoord,
  onSelectLocation,
  onSelectPolygon,
  onHighlightCard,
  selectedCardItem,
  displayMode = 'BOTH'
}: LocationCardDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'NAME' | 'RATING' | 'DISTANCE'>('NEWEST');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'bm-bantul-01': true,
    'bm-tugu-jogja': true,
    'bm-ikn-nol': true
  });
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Toggle favorite status
  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Build unified items from Polygons, History, Batch, and Geodetic Benchmarks
  const allLocationItems = useMemo<SurveyLocationItem[]>(() => {
    const items: SurveyLocationItem[] = [...PRESET_SURVEY_LOCATIONS];

    // 1. Add Bidang Tanah
    polygons.forEach((poly) => {
      if (poly.coordinates && poly.coordinates.length > 0) {
        const centerLat = poly.coordinates.reduce((sum, c) => sum + c.lat, 0) / poly.coordinates.length;
        const centerLon = poly.coordinates.reduce((sum, c) => sum + c.lon, 0) / poly.coordinates.length;
        
        let utmZone = '49S';
        let tm3Zone = '49.1';
        try {
          const conv = convertFromGeo(centerLat, centerLon);
          utmZone = `${conv.utm.zone}${conv.utm.hemi}`;
          tm3Zone = conv.tm3.zone;
        } catch {}

        items.push({
          id: `poly-${poly.id}`,
          name: poly.nama || `Bidang Tanah ${poly.id.slice(0, 4)}`,
          category: 'BIDANG',
          categoryLabel: 'Bidang Tanah',
          lat: centerLat,
          lon: centerLon,
          address: `Poligon ${poly.coordinates.length} Titik Sudut`,
          description: `Bidang tanah terukur dengan luas ${poly.luasSqm ? poly.luasSqm.toLocaleString('id-ID', { maximumFractionDigits: 2 }) : 0} m² (${poly.luasHa ? poly.luasHa.toFixed(4) : 0} Ha).`,
          luasSqm: poly.luasSqm,
          luasHa: poly.luasHa,
          utmZone,
          tm3Zone,
          rating: 4.9,
          visits: poly.coordinates.length * 3,
          tags: ['Bidang Terukur', `Luas ${Math.round(poly.luasSqm || 0)} m²`, `TM-3 ${tm3Zone}`, `${poly.coordinates.length} Sudut`],
          isFavorite: !!favorites[`poly-${poly.id}`],
          dateAdded: 'Tersimpan'
        });
      }
    });

    // 2. Add Conversion History
    historyList.forEach((hist) => {
      let utmZ = '49S';
      let tm3Z = '49.1';
      try {
        utmZ = `${hist.utm.zone}${hist.utm.hemi}`;
        tm3Z = hist.tm3.zone;
      } catch {}

      items.push({
        id: `hist-${hist.id}`,
        name: hist.inputDescription || `Titik ${hist.inputType} (${hist.geo.lat.toFixed(4)}, ${hist.geo.lon.toFixed(4)})`,
        category: 'KONVERSI',
        categoryLabel: `Riwayat ${hist.inputType}`,
        lat: hist.geo.lat,
        lon: hist.geo.lon,
        address: `Input: ${hist.inputType} • Lat: ${hist.geo.lat.toFixed(4)}°, Lon: ${hist.geo.lon.toFixed(4)}°`,
        description: `Hasil konversi koordinat presisi. UTM: ${hist.utm.x.toFixed(2)}, ${hist.utm.y.toFixed(2)} (${utmZ}). TM-3: ${hist.tm3.x.toFixed(2)}, ${hist.tm3.y.toFixed(2)} (${tm3Z}).`,
        utmZone: utmZ,
        tm3Zone: tm3Z,
        rating: 4.5,
        visits: 12,
        tags: [hist.inputType, `TM-3 ${tm3Z}`, `UTM ${utmZ}`, 'Presisi Konversi'],
        isFavorite: !!favorites[`hist-${hist.id}`],
        dateAdded: new Date(hist.timestamp).toLocaleDateString('id-ID')
      });
    });

    // 3. Add Valid Batch Items
    batchList.filter(b => b.isValid && b.lat !== null && b.lon !== null).forEach((batch) => {
      items.push({
        id: `batch-${batch.id}`,
        name: batch.name || `Titik Batch ${batch.id.slice(0, 4)}`,
        category: 'BATCH',
        categoryLabel: 'Titik Batch GIS',
        lat: batch.lat!,
        lon: batch.lon!,
        address: `Lat: ${batch.lat!.toFixed(4)}°, Lon: ${batch.lon!.toFixed(4)}°`,
        description: `Titik survei batch tabel. UTM Zone ${batch.utmZone || 49}${batch.utmHemi || 'S'}. TM-3 Zone ${batch.tm3Zone || '49.1'}.`,
        utmZone: `${batch.utmZone || 49}${batch.utmHemi || 'S'}`,
        tm3Zone: batch.tm3Zone || '49.1',
        rating: 4.2,
        visits: 5,
        tags: ['Batch CSV/TXT', `TM-3 ${batch.tm3Zone || '49.1'}`, 'Data Lapangan'],
        isFavorite: !!favorites[`batch-${batch.id}`],
        dateAdded: 'Tabel Batch'
      });
    });

    return items;
  }, [polygons, historyList, batchList, favorites]);

  // Filter & Search
  const filteredItems = useMemo(() => {
    let result = allLocationItems;

    // Category filter
    if (selectedCategory === 'FAVORIT') {
      result = result.filter(item => favorites[item.id]);
    } else if (selectedCategory === 'BIDANG') {
      result = result.filter(item => item.category === 'BIDANG');
    } else if (selectedCategory === 'KONVERSI') {
      result = result.filter(item => item.category === 'KONVERSI');
    } else if (selectedCategory === 'BATCH') {
      result = result.filter(item => item.category === 'BATCH');
    } else if (selectedCategory === 'BENCHMARK') {
      result = result.filter(item => item.category === 'BENCHMARK');
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(q) ||
        (item.address && item.address.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        item.tags.some(t => t.toLowerCase().includes(q)) ||
        item.lat.toString().includes(q) ||
        item.lon.toString().includes(q) ||
        (item.tm3Zone && item.tm3Zone.toLowerCase().includes(q))
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'NAME') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'RATING') {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === 'DISTANCE' && activeCoord) {
        const distA = Math.hypot(a.lat - activeCoord.lat, a.lon - activeCoord.lon);
        const distB = Math.hypot(b.lat - activeCoord.lat, b.lon - activeCoord.lon);
        return distA - distB;
      }
      return 0; // default newest/preset order
    });

    return result;
  }, [allLocationItems, selectedCategory, searchQuery, sortBy, favorites, activeCoord]);

  // Category counts
  const categoryCounts = useMemo(() => {
    return {
      ALL: allLocationItems.length,
      BIDANG: allLocationItems.filter(i => i.category === 'BIDANG').length,
      KONVERSI: allLocationItems.filter(i => i.category === 'KONVERSI').length,
      BATCH: allLocationItems.filter(i => i.category === 'BATCH').length,
      BENCHMARK: allLocationItems.filter(i => i.category === 'BENCHMARK').length,
      FAVORIT: allLocationItems.filter(i => favorites[i.id]).length
    };
  }, [allLocationItems, favorites]);

  // Copy coordinates handler
  const handleCopyCoord = (item: SurveyLocationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const str = `${item.lat.toFixed(6)}, ${item.lon.toFixed(6)}`;
    navigator.clipboard.writeText(str);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Card click handler
  const handleCardClick = (item: SurveyLocationItem) => {
    if (onHighlightCard) {
      onHighlightCard(item);
    }
    if (item.category === 'BIDANG' && onSelectPolygon) {
      const originalPolyId = item.id.replace('poly-', '');
      onSelectPolygon(originalPolyId);
    }
    onSelectLocation(item.lat, item.lon, item.name);
  };

  // Category Icon helper
  const renderCategoryIcon = (category: string) => {
    switch (category) {
      case 'BIDANG':
        return <Ruler className="w-4 h-4 text-[#1B3F79]" />;
      case 'KONVERSI':
        return <Compass className="w-4 h-4 text-[#1B3F79]" />;
      case 'BATCH':
        return <FileSpreadsheet className="w-4 h-4 text-[#1B3F79]" />;
      case 'BENCHMARK':
        return <MapPin className="w-4 h-4 text-[#1B3F79]" />;
      default:
        return <Globe className="w-4 h-4 text-[#1B3F79]" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. TOP HEADER & FILTER BAR (Clean sharp rectangular UI) */}
      <div className="bg-white border border-[#D1DCE3] p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#E9EEF2] border border-[#D1DCE3] flex items-center justify-center text-[#1B3F79]">
              <MapIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider font-mono flex items-center gap-2">
                Direktori Titik & Bidang
                <span className="text-[10px] bg-[#E9EEF2] text-[#1B3F79] px-2 py-0.5 border border-[#D1DCE3] font-bold">
                  {filteredItems.length} Lokasi
                </span>
              </h2>
              <p className="text-[10px] text-slate-500 font-medium">
                Pilih kartu untuk menyorot dan memfokuskan peta secara instan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Sort selection */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#F8FAFC] border border-[#D1DCE3] text-slate-700 text-[10px] font-bold font-mono px-2 py-1.5 focus:border-[#1B3F79] outline-none cursor-pointer"
            >
              <option value="NEWEST">Terbaru</option>
              <option value="NAME">Nama (A-Z)</option>
              <option value="RATING">Rating Tertinggi</option>
              <option value="DISTANCE">Jarak Terdekat</option>
            </select>
          </div>
        </div>

        {/* Search input with crisp border */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama titik, bidang tanah, zona TM-3, atau koordinat..."
            className="w-full bg-[#F8FAFC] border border-[#D1DCE3] pl-9 pr-8 py-2 text-xs font-mono text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#1B3F79] outline-none font-bold"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Tabs (Strictly sharp buttons) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px] font-bold font-mono">
          {[
            { id: 'ALL', label: 'Semua', count: categoryCounts.ALL },
            { id: 'BIDANG', label: 'Bidang Tanah', count: categoryCounts.BIDANG },
            { id: 'BENCHMARK', label: 'Benchmark Geodesi', count: categoryCounts.BENCHMARK },
            { id: 'KONVERSI', label: 'Riwayat Konversi', count: categoryCounts.KONVERSI },
            { id: 'BATCH', label: 'Titik Batch', count: categoryCounts.BATCH },
            { id: 'FAVORIT', label: 'Favorit', count: categoryCounts.FAVORIT }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-2.5 py-1.5 border whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === tab.id
                  ? 'bg-[#1B3F79] text-white border-[#1B3F79] shadow-sm'
                  : 'bg-[#F8FAFC] text-slate-700 border-[#D1DCE3] hover:border-[#1B3F79] hover:bg-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[9px] px-1 py-0.2 border ${
                selectedCategory === tab.id 
                  ? 'bg-white/20 text-white border-white/30' 
                  : 'bg-slate-200/70 text-slate-700 border-slate-300'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. CARD LIST / DIRECTORY LIST (Sharp geometric cards like the image reference) */}
      <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-[#D1DCE3] p-8 text-center space-y-2">
            <div className="w-10 h-10 bg-[#E9EEF2] border border-[#D1DCE3] flex items-center justify-center mx-auto text-[#1B3F79]">
              <Search className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-800 font-mono">Tidak ada lokasi yang cocok</p>
            <p className="text-[10px] text-slate-500 font-sans">
              Coba kata kunci lain atau ubah filter kategori di atas.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = selectedCardItem?.id === item.id;
            const isFav = !!favorites[item.id];

            return (
              <div
                key={item.id}
                onClick={() => handleCardClick(item)}
                className={`group bg-white border p-4 transition-all duration-200 cursor-pointer shadow-sm relative ${
                  isSelected
                    ? 'border-2 border-[#1B3F79] bg-gradient-to-r from-white to-[#F0F4F8] shadow-md'
                    : 'border-[#D1DCE3] hover:border-[#1B3F79] hover:bg-[#FBFDFE]'
                }`}
              >
                {/* Header row: Icon Box, Title, Zone/Rating */}
                <div className="flex items-start gap-3">
                  {/* Square sharp icon container */}
                  <div className={`w-10 h-10 border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected 
                      ? 'bg-[#1B3F79] text-white border-[#1B3F79]' 
                      : 'bg-[#E9EEF2] text-[#1B3F79] border-[#D1DCE3] group-hover:border-[#1B3F79]'
                  }`}>
                    {renderCategoryIcon(item.category)}
                  </div>

                  {/* Title & subtitle details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black text-slate-900 font-sans truncate group-hover:text-[#1B3F79] transition-colors">
                        {item.name}
                      </h3>
                      
                      {/* Rating / TM3 Zone Badge */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.rating && (
                          <span className="text-[10px] font-bold font-mono text-amber-600 flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.5 border border-amber-200">
                            ★ {item.rating.toFixed(1)}
                          </span>
                        )}
                        {item.tm3Zone && (
                          <span className="text-[9px] font-black font-mono text-[#1B3F79] bg-[#E9EEF2] px-1.5 py-0.5 border border-[#D1DCE3]">
                            TM-3 {item.tm3Zone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Subtitle / Address / Lat Lon */}
                    <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                      {item.address || `Lat: ${item.lat.toFixed(4)}, Lon: ${item.lon.toFixed(4)}`}
                    </p>

                    {/* Coordinates & Metrics Row */}
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-600 font-mono">
                      <div className="flex items-center gap-1">
                        <Navigation className="w-3 h-3 text-[#1B3F79]" />
                        <span>{item.lat.toFixed(4)}°, {item.lon.toFixed(4)}°</span>
                      </div>
                      
                      {item.luasSqm ? (
                        <div className="flex items-center gap-1 text-[#1B3F79] font-bold">
                          <Ruler className="w-3 h-3" />
                          <span>{item.luasSqm.toLocaleString('id-ID', { maximumFractionDigits: 0 })} m²</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-slate-400">
                          <Eye className="w-3 h-3" />
                          <span>{item.visits || 10} cek</span>
                        </div>
                      )}
                    </div>

                    {/* Tag Chips (Strictly sharp badges) */}
                    <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                      {item.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] font-bold font-mono px-2 py-0.5 bg-[#F8FAFC] text-slate-700 border border-[#D1DCE3] group-hover:border-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions column: Favorite & Copy */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0 ml-1">
                    <button
                      onClick={(e) => toggleFavorite(item.id, e)}
                      title={isFav ? "Hapus dari favorit" : "Tambah ke favorit"}
                      className={`p-1.5 border transition-colors cursor-pointer ${
                        isFav 
                          ? 'bg-rose-50 text-rose-600 border-rose-200' 
                          : 'bg-[#F8FAFC] text-slate-400 hover:text-rose-500 border-[#D1DCE3]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-600 text-rose-600' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => handleCopyCoord(item, e)}
                      title="Salin Koordinat (Lat, Lon)"
                      className="p-1.5 bg-[#F8FAFC] hover:bg-[#E9EEF2] text-slate-600 hover:text-[#1B3F79] border border-[#D1DCE3] transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. HORIZONTAL CAROUSEL SWIPER BAR (When requested or for quick sliding) */}
      <div className="bg-white border border-[#D1DCE3] p-3 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#1B3F79]" />
            Carousel Lokasi ({filteredItems.length})
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCarouselIndex(prev => Math.max(0, prev - 1))}
              disabled={carouselIndex === 0}
              className="p-1 bg-[#F8FAFC] border border-[#D1DCE3] text-slate-700 hover:bg-[#E9EEF2] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[9px] font-mono font-bold text-slate-500 px-1">
              {filteredItems.length > 0 ? `${carouselIndex + 1}/${filteredItems.length}` : '0/0'}
            </span>
            <button
              onClick={() => setCarouselIndex(prev => Math.min(filteredItems.length - 1, prev + 1))}
              disabled={carouselIndex >= filteredItems.length - 1}
              className="p-1 bg-[#F8FAFC] border border-[#D1DCE3] text-slate-700 hover:bg-[#E9EEF2] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel slide strip */}
        {filteredItems[carouselIndex] && (
          <div 
            onClick={() => handleCardClick(filteredItems[carouselIndex])}
            className="bg-[#F8FAFC] border border-[#1B3F79] p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-white transition-all shadow-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 bg-[#1B3F79] text-white flex items-center justify-center shrink-0 border border-[#1B3F79]">
                {renderCategoryIcon(filteredItems[carouselIndex].category)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-slate-900 font-sans truncate">
                    {filteredItems[carouselIndex].name}
                  </h4>
                  <span className="text-[8px] font-mono bg-[#E9EEF2] text-[#1B3F79] px-1 border border-[#D1DCE3]">
                    {filteredItems[carouselIndex].tm3Zone ? `TM3 ${filteredItems[carouselIndex].tm3Zone}` : 'WGS84'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono truncate">
                  {filteredItems[carouselIndex].lat.toFixed(4)}°, {filteredItems[carouselIndex].lon.toFixed(4)}° • {filteredItems[carouselIndex].address || 'Titik Terverifikasi'}
                </p>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick(filteredItems[carouselIndex]);
              }}
              className="px-2.5 py-1.5 bg-[#1B3F79] hover:bg-[#2455A2] text-white text-[10px] font-bold font-mono flex items-center gap-1 shrink-0 cursor-pointer shadow-sm"
            >
              <Maximize2 className="w-3 h-3" />
              Fokus
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

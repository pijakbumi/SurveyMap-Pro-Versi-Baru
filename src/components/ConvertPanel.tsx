import React from 'react';
import {
  CoordinateType,
  GeographicCoord,
  UtmCoord,
  Tm3Coord,
  ConversionHistoryItem,
  ValidationError,
} from '../types';
import CoordinateHistory from './CoordinateHistory';
import {
  BookmarkPlus,
  Check,
  Copy,
  Crosshair,
  Map,
  MapPin,
} from 'lucide-react';

export interface ConversionResults {
  geo: GeographicCoord;
  utm: UtmCoord;
  tm3: Tm3Coord;
}

export interface ConvertPanelProps {
  activeTab: CoordinateType;
  tabBar: React.ReactNode;
  isConverterTwoColumnDesktop: boolean;

  // Smart paste & validation
  smartPasteText: string;
  smartPasteFeedback: string | null;
  onSmartPasteChange: (value: string) => void;
  onSmartPasteReset: () => void;
  errors: ValidationError[];

  // WGS84 inputs
  latInput: string;
  lonInput: string;
  onLatInputChange: (value: string) => void;
  onLonInputChange: (value: string) => void;

  // DMS inputs
  dmsLatD: string;
  dmsLatM: string;
  dmsLatS: string;
  dmsLatDir: 'N' | 'S';
  dmsLonD: string;
  dmsLonM: string;
  dmsLonS: string;
  dmsLonDir: 'E' | 'W';
  onDmsLatDChange: (value: string) => void;
  onDmsLatMChange: (value: string) => void;
  onDmsLatSChange: (value: string) => void;
  onDmsLatDirChange: (value: 'N' | 'S') => void;
  onDmsLonDChange: (value: string) => void;
  onDmsLonMChange: (value: string) => void;
  onDmsLonSChange: (value: string) => void;
  onDmsLonDirChange: (value: 'E' | 'W') => void;

  // UTM inputs
  utmZone: number;
  utmHemi: 'N' | 'S';
  utmX: string;
  utmY: string;
  onUtmZoneChange: (value: number) => void;
  onUtmHemiChange: (value: 'N' | 'S') => void;
  onUtmXChange: (value: string) => void;
  onUtmYChange: (value: string) => void;

  // TM-3° inputs
  tm3Zone: string;
  tm3ZoneMode: 'AUTO' | 'MANUAL';
  tm3X: string;
  tm3Y: string;
  onTm3ZoneChange: (value: string) => void;
  onTm3XChange: (value: string) => void;
  onTm3YChange: (value: string) => void;

  // Form actions
  onFirstInputPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  onCalculate: () => void;
  onSaveCurrentPointToHistory: () => void;
  onViewActiveOnMap: (coord?: GeographicCoord) => void;

  // Results & copy state
  results: ConversionResults | null;
  copyFormatMode: 'COMMA' | 'TAB';
  copiedField: string | null;
  onCopyFormatModeChange: (mode: 'COMMA' | 'TAB') => void;
  onCopyAllResults: () => void;
  onCopy: (text: string, fieldId: string) => void;
  formatCoordinatePairForCopy: (val1: string, val2: string) => string;
  getDmsString: (val: number, isLat: boolean) => string;

  // History
  history: ConversionHistoryItem[];
  onSelectHistory: (item: ConversionHistoryItem) => void;
  onViewHistoryItemOnMap: (item: ConversionHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearAllHistory: () => void;
}

export default function ConvertPanel({
  activeTab,
  tabBar,
  isConverterTwoColumnDesktop,
  smartPasteText,
  smartPasteFeedback,
  onSmartPasteChange,
  onSmartPasteReset,
  errors,
  latInput,
  lonInput,
  onLatInputChange,
  onLonInputChange,
  dmsLatD,
  dmsLatM,
  dmsLatS,
  dmsLatDir,
  dmsLonD,
  dmsLonM,
  dmsLonS,
  dmsLonDir,
  onDmsLatDChange,
  onDmsLatMChange,
  onDmsLatSChange,
  onDmsLatDirChange,
  onDmsLonDChange,
  onDmsLonMChange,
  onDmsLonSChange,
  onDmsLonDirChange,
  utmZone,
  utmHemi,
  utmX,
  utmY,
  onUtmZoneChange,
  onUtmHemiChange,
  onUtmXChange,
  onUtmYChange,
  tm3Zone,
  tm3ZoneMode,
  tm3X,
  tm3Y,
  onTm3ZoneChange,
  onTm3XChange,
  onTm3YChange,
  onFirstInputPaste,
  onCalculate,
  onSaveCurrentPointToHistory,
  onViewActiveOnMap,
  results,
  copyFormatMode,
  copiedField,
  onCopyFormatModeChange,
  onCopyAllResults,
  onCopy,
  formatCoordinatePairForCopy,
  getDmsString,
  history,
  onSelectHistory,
  onViewHistoryItemOnMap,
  onDeleteHistoryItem,
  onClearAllHistory,
}: ConvertPanelProps) {
  return (
    <section
      role="tabpanel"
      aria-label="Panel Konversi Koordinat"
      className={
        isConverterTwoColumnDesktop
          ? 'w-full lg:grid lg:grid-cols-12 lg:divide-x lg:divide-[#DDE4EA] lg:min-h-full'
          : 'divide-y divide-[#DDE4EA]'
      }
    >
      {/* LEFT COLUMN IN 2-COL MODE (OR TOP IN 1-COL MODE): 01 / INPUT + 03 / RIWAYAT */}
      <div
        className={
          isConverterTwoColumnDesktop
            ? 'lg:col-span-6 divide-y divide-[#DDE4EA] min-w-0'
            : 'divide-y divide-[#DDE4EA] min-w-0'
        }
      >
        {/* ========================================================= */}
        {/* 01 / INPUT KOORDINAT                                      */}
        {/* ========================================================= */}
        <div className="px-5 py-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-[#556775]">
              Input Koordinat
            </span>
            <button
              type="button"
              onClick={() => onViewActiveOnMap()}
              className="lg:hidden text-xs font-semibold text-[#245B78] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Map className="w-3.5 h-3.5" />
              <span>Plot / Ambil dari Peta</span>
            </button>
            <span className="hidden lg:inline text-[11px] text-[#556775]">
              Klik peta untuk pilih titik
            </span>
          </div>

          {/* Flat Underline Tab Bar (Zero Boxy Pills) */}
          {tabBar}

          {/* Smart Paste Box (for single-point tabs) */}
          <div className="bg-[#F2F5F7] px-3 py-2 rounded-[4px] border border-[#DDE4EA]">
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="smartPasteField"
                className="text-[11px] font-semibold text-[#142B3B]"
              >
                Tempel Cepat (WhatsApp / GPS / Excel)
              </label>
              {smartPasteFeedback && (
                <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                  {smartPasteFeedback}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="smartPasteField"
                type="text"
                value={smartPasteText}
                onChange={(e) => onSmartPasteChange(e.target.value)}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (pasted) {
                    e.preventDefault();
                    onSmartPasteChange(pasted);
                  }
                }}
                placeholder={
                  activeTab === 'UTM'
                    ? 'Tempel pasangan E, N (misal: 426365.12, 9128345.82)'
                    : activeTab === 'TM3'
                    ? 'Tempel pasangan X, Y (misal: 241285.50 1428510.40)'
                    : 'Contoh: -7.782921, 110.367085'
                }
                className="flex-1 h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              {smartPasteText && (
                <button
                  type="button"
                  onClick={onSmartPasteReset}
                  className="h-9 px-2.5 rounded-[4px] text-xs font-medium text-[#556775] hover:text-[#142B3B] hover:bg-white cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Validation Errors */}
          {errors.length > 0 && (
            <div
              className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-[4px] px-3 py-2 space-y-1"
              role="alert"
            >
              {errors.map((err, idx) => (
                <p key={idx}>
                  <strong className="font-semibold">{err.field}:</strong> {err.message}
                </p>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCalculate();
            }}
            className="space-y-3"
            noValidate
          >
            {/* WGS84 (DD) */}
            {activeTab === 'GEO' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inLat" className="block text-xs font-medium text-[#556775] mb-1">
                    Lintang (Lat)
                  </label>
                  <input
                    id="inLat"
                    type="text"
                    value={latInput}
                    onPaste={onFirstInputPaste}
                    onChange={(e) => onLatInputChange(e.target.value.replace(',', '.'))}
                    placeholder="-7.782921"
                    className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B] focus:border-[#245B78]"
                  />
                </div>
                <div>
                  <label htmlFor="inLng" className="block text-xs font-medium text-[#556775] mb-1">
                    Bujur (Lon)
                  </label>
                  <input
                    id="inLng"
                    type="text"
                    value={lonInput}
                    onChange={(e) => onLonInputChange(e.target.value.replace(',', '.'))}
                    placeholder="110.367085"
                    className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B] focus:border-[#245B78]"
                  />
                </div>
              </div>
            )}

            {/* DMS */}
            {activeTab === 'DMS' && (
              <div className="space-y-2.5">
                <div>
                  <span className="block text-xs font-medium text-[#556775] mb-1">
                    Lintang (D° M&apos; S&quot;)
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    <input
                      type="number"
                      aria-label="Derajat Lintang"
                      placeholder="D"
                      value={dmsLatD}
                      onChange={(e) => onDmsLatDChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <input
                      type="number"
                      aria-label="Menit Lintang"
                      placeholder="M"
                      value={dmsLatM}
                      onChange={(e) => onDmsLatMChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <input
                      type="number"
                      step="any"
                      aria-label="Detik Lintang"
                      placeholder="S"
                      value={dmsLatS}
                      onChange={(e) => onDmsLatSChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <select
                      aria-label="Hemisfer Lintang"
                      value={dmsLatDir}
                      onChange={(e) => onDmsLatDirChange(e.target.value as 'N' | 'S')}
                      className="h-10 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    >
                      <option value="S">LS</option>
                      <option value="N">LU</option>
                    </select>
                  </div>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[#556775] mb-1">
                    Bujur (D° M&apos; S&quot;)
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    <input
                      type="number"
                      aria-label="Derajat Bujur"
                      placeholder="D"
                      value={dmsLonD}
                      onChange={(e) => onDmsLonDChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <input
                      type="number"
                      aria-label="Menit Bujur"
                      placeholder="M"
                      value={dmsLonM}
                      onChange={(e) => onDmsLonMChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <input
                      type="number"
                      step="any"
                      aria-label="Detik Bujur"
                      placeholder="S"
                      value={dmsLonS}
                      onChange={(e) => onDmsLonSChange(e.target.value)}
                      className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                    <select
                      aria-label="Hemisfer Bujur"
                      value={dmsLonDir}
                      onChange={(e) => onDmsLonDirChange(e.target.value as 'E' | 'W')}
                      className="h-10 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    >
                      <option value="E">BT</option>
                      <option value="W">BB</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* UTM */}
            {activeTab === 'UTM' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inUtmZone" className="block text-xs font-medium text-[#556775] mb-1">
                      Zona UTM
                    </label>
                    <select
                      id="inUtmZone"
                      value={utmZone}
                      onChange={(e) => onUtmZoneChange(parseInt(e.target.value, 10) || 49)}
                      className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    >
                      <option value={46}>46 (90°–96°)</option>
                      <option value={47}>47 (96°–102°)</option>
                      <option value={48}>48 (102°–108°)</option>
                      <option value={49}>49 (108°–114°)</option>
                      <option value={50}>50 (114°–120°)</option>
                      <option value={51}>51 (120°–126°)</option>
                      <option value={52}>52 (126°–132°)</option>
                      <option value={53}>53 (132°–138°)</option>
                      <option value={54}>54 (138°–144°)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="inUtmHemi" className="block text-xs font-medium text-[#556775] mb-1">
                      Hemisfer
                    </label>
                    <select
                      id="inUtmHemi"
                      value={utmHemi}
                      onChange={(e) => onUtmHemiChange(e.target.value as 'N' | 'S')}
                      className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    >
                      <option value="S">Selatan (S)</option>
                      <option value="N">Utara (N)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inUtmE" className="block text-xs font-medium text-[#556775] mb-1">
                      Easting (m)
                    </label>
                    <input
                      id="inUtmE"
                      type="text"
                      value={utmX}
                      onPaste={onFirstInputPaste}
                      onChange={(e) => onUtmXChange(e.target.value.replace(',', '.'))}
                      className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="inUtmN" className="block text-xs font-medium text-[#556775] mb-1">
                      Northing (m)
                    </label>
                    <input
                      id="inUtmN"
                      type="text"
                      value={utmY}
                      onChange={(e) => onUtmYChange(e.target.value.replace(',', '.'))}
                      className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TM-3° */}
            {activeTab === 'TM3' && (
              <div className="space-y-2.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="inTm3Zone" className="block text-xs font-medium text-[#556775]">
                      Zona TM-3°
                    </label>
                    <span className="font-mono text-[11px] text-[#168C86] font-medium">
                      {tm3ZoneMode === 'AUTO' ? 'Otomatis dari bujur' : 'Dikunci manual'}
                    </span>
                  </div>
                  <select
                    id="inTm3Zone"
                    value={tm3Zone}
                    onChange={(e) => onTm3ZoneChange(e.target.value)}
                    className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                  >
                    <option value="46.2">46.2 (CM 94.5° BT)</option>
                    <option value="47.1">47.1 (CM 97.5° BT)</option>
                    <option value="47.2">47.2 (CM 100.5° BT)</option>
                    <option value="48.1">48.1 (CM 103.5° BT)</option>
                    <option value="48.2">48.2 (CM 106.5° BT)</option>
                    <option value="49.1">49.1 (CM 109.5° BT)</option>
                    <option value="49.2">49.2 (CM 112.5° BT)</option>
                    <option value="50.1">50.1 (CM 115.5° BT)</option>
                    <option value="50.2">50.2 (CM 118.5° BT)</option>
                    <option value="51.1">51.1 (CM 121.5° BT)</option>
                    <option value="51.2">51.2 (CM 124.5° BT)</option>
                    <option value="52.1">52.1 (CM 127.5° BT)</option>
                    <option value="52.2">52.2 (CM 130.5° BT)</option>
                    <option value="53.1">53.1 (CM 133.5° BT)</option>
                    <option value="53.2">53.2 (CM 136.5° BT)</option>
                    <option value="54.1">54.1 (CM 139.5° BT)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inTm3X" className="block text-xs font-medium text-[#556775] mb-1">
                      X / Easting (m)
                    </label>
                    <input
                      id="inTm3X"
                      type="text"
                      value={tm3X}
                      onPaste={onFirstInputPaste}
                      onChange={(e) => onTm3XChange(e.target.value.replace(',', '.'))}
                      className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="inTm3Y" className="block text-xs font-medium text-[#556775] mb-1">
                      Y / Northing (m)
                    </label>
                    <input
                      id="inTm3Y"
                      type="text"
                      value={tm3Y}
                      onChange={(e) => onTm3YChange(e.target.value.replace(',', '.'))}
                      className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="submit"
                className="flex-1 h-10 px-4 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Hitung</span>
              </button>
              <button
                type="button"
                disabled={!results}
                onClick={onSaveCurrentPointToHistory}
                className="h-10 px-3.5 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] hover:border-[#CBD6DE] hover:text-[#245B78] disabled:text-slate-400 disabled:hover:bg-white disabled:hover:border-slate-300 disabled:cursor-not-allowed text-[#142B3B] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Simpan titik aktif ke riwayat"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>Simpan</span>
              </button>
            </div>
          </form>
        </div>

        {/* In 2-column desktop mode, 03 / Riwayat Titik sits directly in the left column below 01 / Input */}
        {isConverterTwoColumnDesktop && (
          <div className="py-4">
            <div className="px-5 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#556775]">
                  Riwayat Titik
                </span>
                <span className="font-mono text-xs font-semibold text-[#245B78]">
                  {history.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClearAllHistory}
                disabled={history.length === 0}
                className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Hapus Semua
              </button>
            </div>
            <CoordinateHistory
              historyList={history}
              onSelectHistory={onSelectHistory}
              onViewOnMap={onViewHistoryItemOnMap}
              onDeleteHistory={onDeleteHistoryItem}
              onClearAll={onClearAllHistory}
              embedded={true}
            />
          </div>
        )}
      </div>

      {/* RIGHT COLUMN IN 2-COL MODE (OR MIDDLE IN 1-COL MODE): 02 / HASIL TRANSFORMASI */}
      <div
        className={
          isConverterTwoColumnDesktop
            ? 'lg:col-span-6 divide-y divide-[#DDE4EA] min-w-0'
            : 'divide-y divide-[#DDE4EA] min-w-0'
        }
      >
        <div className="py-4">
          <div className="px-5 mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-[#556775]">
              Hasil Konversi
            </span>

            {results && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onViewActiveOnMap(results.geo)}
                  className="lg:hidden h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-xs font-semibold text-[#245B78] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Tampilkan titik hasil konversi di peta"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Lihat di Peta</span>
                </button>

                <button
                  type="button"
                  onClick={onCopyAllResults}
                  className="h-9 px-2.5 rounded-[4px] text-xs font-semibold text-[#245B78] hover:text-[#142B3B] flex items-center gap-1 hover:bg-[#F2F5F7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedField === 'all_results' ? (
                    <Check className="w-3.5 h-3.5 text-[#168C86]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedField === 'all_results' ? 'Tersalin' : 'Salin Semua'}</span>
                </button>
              </div>
            )}
          </div>

          {!results ? (
            <div className="px-5 py-6 border-t border-[#DDE4EA] text-xs text-[#556775] leading-relaxed">
              Masukkan koordinat, klik peta, atau tekan Lokasi Saya untuk melihat hasil konversi.
            </div>
          ) : (
            <>
          {/* Copy Delimiter Format Selector: CAD (Comma) vs Excel (Tab) */}
          <div className="px-5 pb-3 flex items-center justify-between gap-2 border-b border-[#DDE4EA]">
            <span className="text-xs text-[#556775]">Format Salin Angka:</span>
            <div
              className="inline-flex bg-[#F2F5F7] p-0.5 rounded-[4px] border border-[#DDE4EA]"
              role="group"
              aria-label="Format pemisah salin koordinat"
            >
              <button
                type="button"
                aria-pressed={copyFormatMode === 'COMMA'}
                onClick={() => onCopyFormatModeChange('COMMA')}
                className={`px-2.5 py-1 rounded-[3px] text-xs font-sans transition-colors cursor-pointer whitespace-nowrap ${
                  copyFormatMode === 'COMMA'
                    ? 'bg-white text-[#142B3B] font-semibold shadow-2xs'
                    : 'text-[#556775] hover:text-[#142B3B] font-medium'
                }`}
                title="Format X, Y dengan pemisah koma (cocok untuk AutoCAD / CSV)"
              >
                Koma (CAD)
              </button>
              <button
                type="button"
                aria-pressed={copyFormatMode === 'TAB'}
                onClick={() => onCopyFormatModeChange('TAB')}
                className={`px-2.5 py-1 rounded-[3px] text-xs font-sans transition-colors cursor-pointer whitespace-nowrap ${
                  copyFormatMode === 'TAB'
                    ? 'bg-white text-[#142B3B] font-semibold shadow-2xs'
                    : 'text-[#556775] hover:text-[#142B3B] font-medium'
                }`}
                title="Format X [Tab] Y agar langsung terpisah 2 kolom saat ditempel di Excel / Sheets"
              >
                Tab (Excel)
              </button>
            </div>
          </div>

          {/* Compact Active Input Summary Row */}
          {(() => {
            const dmsLat = getDmsString(results.geo.lat, true);
            const dmsLon = getDmsString(results.geo.lon, false);
            const activeSummary =
              activeTab === 'UTM'
                ? {
                    label: `Input UTM ${results.utm.zone}${results.utm.hemi}:`,
                    content: `${results.utm.x.toFixed(4)}, ${results.utm.y.toFixed(4)}`,
                    copyValue: formatCoordinatePairForCopy(
                      results.utm.x.toFixed(4),
                      results.utm.y.toFixed(4)
                    ),
                  }
                : activeTab === 'TM3'
                ? {
                    label: `Input TM-3° ${results.tm3.zone}:`,
                    content: `${results.tm3.x.toFixed(4)}, ${results.tm3.y.toFixed(4)}`,
                    copyValue: formatCoordinatePairForCopy(
                      results.tm3.x.toFixed(4),
                      results.tm3.y.toFixed(4)
                    ),
                  }
                : activeTab === 'DMS'
                ? {
                    label: 'Input DMS:',
                    content: (
                      <>
                        <span className="inline-block whitespace-nowrap">{dmsLat},</span>{' '}
                        <span className="inline-block whitespace-nowrap">{dmsLon}</span>
                      </>
                    ),
                    copyValue: formatCoordinatePairForCopy(dmsLat, dmsLon),
                  }
                : {
                    label: 'Input WGS84:',
                    content: `${results.geo.lat.toFixed(6)}, ${results.geo.lon.toFixed(6)}`,
                    copyValue: formatCoordinatePairForCopy(
                      results.geo.lat.toFixed(6),
                      results.geo.lon.toFixed(6)
                    ),
                  };

            return (
              <div className="px-5 py-2 bg-[#F2F5F7] border-b border-[#DDE4EA] flex items-center justify-between gap-2">
                <p className="min-w-0 font-mono text-xs text-[#556775] tabular-nums leading-snug">
                  <span className="font-semibold text-[#142B3B] mr-1.5">
                    {activeSummary.label}
                  </span>
                  <span className="text-[#142B3B]">{activeSummary.content}</span>
                </p>
                <button
                  type="button"
                  onClick={() => onCopy(activeSummary.copyValue, 'active_input_row')}
                  className="shrink-0 h-7 px-2 rounded-[4px] hover:bg-white text-[#556775] hover:text-[#245B78] flex items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer"
                  aria-label="Salin nilai input aktif"
                  title="Salin nilai koordinat input aktif"
                >
                  {copiedField === 'active_input_row' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168C86]" />
                      <span className="font-semibold text-[#168C86]">
                        {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                      </span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            );
          })()}

          {/* Flat Ledger Rows (Un-highlighted TM-3° row without BPN label; hides activeTab system) */}
          <div className="divide-y divide-[#DDE4EA]">
            {/* TM-3° Row — 16px semibold, flat without highlight & without BPN */}
            {activeTab !== 'TM3' && (
              <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                    <span className="text-xs font-semibold text-[#142B3B]">
                      TM-3°
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                      Zona {results.tm3.zone}
                    </span>
                    {tm3ZoneMode !== 'AUTO' && (
                      <span className="text-[11px] text-[#556775]">
                        · Dikunci manual
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[15px] font-semibold text-[#142B3B] tabular-nums leading-snug">
                    <span className="whitespace-nowrap">
                      <span className="text-[#556775] font-medium">X</span> {results.tm3.x.toFixed(4)} m
                    </span>
                    <span className="whitespace-nowrap">
                      <span className="text-[#556775] font-medium">Y</span> {results.tm3.y.toFixed(4)} m
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      formatCoordinatePairForCopy(
                        results.tm3.x.toFixed(4),
                        results.tm3.y.toFixed(4)
                      ),
                      'tm3_row'
                    )
                  }
                  className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                  aria-label="Salin koordinat TM-3"
                  title={
                    copyFormatMode === 'TAB'
                      ? 'Salin X [Tab] Y untuk 2 kolom Excel'
                      : 'Salin X, Y untuk AutoCAD / CSV'
                  }
                >
                  {copiedField === 'tm3_row' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168C86]" />
                      <span className="text-[11px] font-semibold text-[#168C86]">
                        {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                      </span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            {/* UTM Row — 15px medium */}
            {activeTab !== 'UTM' && (
              <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#142B3B]">UTM</span>
                    <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                      {results.utm.zone}
                      {results.utm.hemi}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[15px] font-semibold text-[#142B3B] tabular-nums leading-snug">
                    <span className="whitespace-nowrap">
                      <span className="text-[#556775]">E</span> {results.utm.x.toFixed(4)} m
                    </span>
                    <span className="whitespace-nowrap">
                      <span className="text-[#556775]">N</span> {results.utm.y.toFixed(4)} m
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      formatCoordinatePairForCopy(
                        results.utm.x.toFixed(4),
                        results.utm.y.toFixed(4)
                      ),
                      'utm_row'
                    )
                  }
                  className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                  aria-label="Salin koordinat UTM"
                  title={
                    copyFormatMode === 'TAB'
                      ? 'Salin E [Tab] N untuk 2 kolom Excel'
                      : 'Salin E, N untuk AutoCAD / CSV'
                  }
                >
                  {copiedField === 'utm_row' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168C86]" />
                      <span className="text-[11px] font-semibold text-[#168C86]">
                        {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                      </span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            {/* WGS84 Desimal Row — 15px medium, 6 decimals */}
            {activeTab !== 'GEO' && (
              <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-[#142B3B] mb-1">
                    WGS84 Desimal
                  </span>
                  <p className="font-mono text-[15px] font-semibold text-[#142B3B] tabular-nums leading-snug break-words">
                    {results.geo.lat.toFixed(6)}, {results.geo.lon.toFixed(6)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      formatCoordinatePairForCopy(
                        results.geo.lat.toFixed(6),
                        results.geo.lon.toFixed(6)
                      ),
                      'wgs84_row'
                    )
                  }
                  className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                  aria-label="Salin koordinat WGS84"
                >
                  {copiedField === 'wgs84_row' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168C86]" />
                      <span className="text-[11px] font-semibold text-[#168C86]">
                        {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                      </span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            {/* Geografis DMS Row — 15px medium */}
            {activeTab !== 'DMS' && (
              <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-[#142B3B] mb-1">
                    Geografis DMS
                  </span>
                  <p className="font-mono text-[15px] font-semibold text-[#142B3B] tabular-nums leading-snug">
                    <span className="inline-block whitespace-nowrap">
                      {getDmsString(results.geo.lat, true)},
                    </span>{' '}
                    <span className="inline-block whitespace-nowrap">
                      {getDmsString(results.geo.lon, false)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      formatCoordinatePairForCopy(
                        getDmsString(results.geo.lat, true),
                        getDmsString(results.geo.lon, false)
                      ),
                      'dms_row'
                    )
                  }
                  className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                  aria-label="Salin koordinat DMS"
                >
                  {copiedField === 'dms_row' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168C86]" />
                      <span className="text-[11px] font-semibold text-[#168C86]">
                        {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                      </span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
            </>
          )}
        </div>

        {/* In 1-column mode (when map is open on desktop, or on mobile < lg), 03 / Riwayat Titik renders at the bottom */}
        <div className={isConverterTwoColumnDesktop ? 'lg:hidden py-4' : 'py-4'}>
          <div className="px-5 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#556775]">
                Riwayat Titik
              </span>
              <span className="font-mono text-xs font-semibold text-[#245B78]">
                {history.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearAllHistory}
              disabled={history.length === 0}
              className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Hapus Semua
            </button>
          </div>
          <CoordinateHistory
            historyList={history}
            onSelectHistory={onSelectHistory}
            onViewOnMap={onViewHistoryItemOnMap}
            onDeleteHistory={onDeleteHistoryItem}
            onClearAll={onClearAllHistory}
            embedded={true}
          />
        </div>
      </div>
    </section>
  );
}

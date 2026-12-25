import React from 'react';
import {
  BatchCoordinateItem,
  ConversionHistoryItem,
  GeographicCoord,
  ValidationError,
} from '../types';
import CoordinateHistory from './CoordinateHistory';
import { Crosshair, Map, MapPin, Trash2 } from 'lucide-react';

export interface BatchPanelProps {
  tabBar: React.ReactNode;
  isConverterTwoColumnDesktop: boolean;
  showBatchMap: boolean;
  onToggleBatchMap: () => void;

  // Validation errors
  errors: ValidationError[];

  // Batch input state
  batchSourceType: 'GEO' | 'UTM' | 'TM3';
  batchRawInput: string;
  batchList: BatchCoordinateItem[];
  onBatchSourceTypeChange: (mode: 'GEO' | 'UTM' | 'TM3') => void;
  onBatchRawInputChange: (text: string) => void;
  onBatchFileUpload: (file: File) => void;
  onDownloadTemplateBatch: (format: 'csv' | 'txt') => void;
  onProcessBatch: () => void;
  onClearBatch: () => void;

  // Batch results actions
  copiedField: string | null;
  onViewActiveOnMap: (coord?: GeographicCoord) => void;
  onFocusBatchItem: (item: BatchCoordinateItem) => void;
  onDeleteBatchItem: (id: string) => void;
  onCopyBatchToExcel: () => void;
  onDownloadCSV: () => void;
  onDownloadDXF: (crs: 'UTM' | 'TM3') => void;

  // History (preserves exact 2-col desktop & 1-col mobile placement)
  history: ConversionHistoryItem[];
  onSelectHistory: (item: ConversionHistoryItem) => void;
  onViewHistoryItemOnMap: (item: ConversionHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearAllHistory: () => void;
}

export default function BatchPanel({
  tabBar,
  isConverterTwoColumnDesktop,
  showBatchMap,
  onToggleBatchMap,
  errors,
  batchSourceType,
  batchRawInput,
  batchList,
  onBatchSourceTypeChange,
  onBatchRawInputChange,
  onBatchFileUpload,
  onDownloadTemplateBatch,
  onProcessBatch,
  onClearBatch,
  copiedField,
  onViewActiveOnMap,
  onFocusBatchItem,
  onDeleteBatchItem,
  onCopyBatchToExcel,
  onDownloadCSV,
  onDownloadDXF,
  history,
  onSelectHistory,
  onViewHistoryItemOnMap,
  onDeleteHistoryItem,
  onClearAllHistory,
}: BatchPanelProps) {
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
            ? showBatchMap
              ? 'lg:col-span-5 divide-y divide-[#DDE4EA] min-w-0'
              : 'lg:col-span-4 divide-y divide-[#DDE4EA] min-w-0'
            : 'divide-y divide-[#DDE4EA] min-w-0'
        }
      >
        {/* ========================================================= */}
        {/* 01 / INPUT KOORDINAT (MODE BATCH)                         */}
        {/* ========================================================= */}
        <div className="px-5 py-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
              01 / Input Koordinat
            </span>
            <button
              type="button"
              onClick={() => onViewActiveOnMap()}
              className="lg:hidden text-xs font-semibold text-[#245B78] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Map className="w-3.5 h-3.5" />
              <span>Plot / Ambil dari Peta</span>
            </button>
          </div>

          {/* Flat Underline Tab Bar (Zero Boxy Pills) */}
          {tabBar}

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

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#556775] mb-1">
                Sistem Proyeksi Input Batch
              </label>
              <div className="grid grid-cols-3 border-b border-[#DDE4EA]">
                {[
                  { id: 'GEO', label: 'WGS84 (DD)' },
                  { id: 'UTM', label: 'UTM' },
                  { id: 'TM3', label: 'TM-3°' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onBatchSourceTypeChange(mode.id as 'GEO' | 'UTM' | 'TM3')}
                    className={`pb-1.5 text-xs font-sans transition-colors cursor-pointer ${
                      batchSourceType === mode.id
                        ? 'font-semibold text-[#245B78] border-b-2 border-[#245B78]'
                        : 'font-medium text-[#556775] hover:text-[#142B3B] border-b-2 border-transparent'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="batchTextarea" className="text-xs font-medium text-[#556775]">
                  Daftar Koordinat (CSV / TXT)
                </label>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onDownloadTemplateBatch('csv')}
                    className="text-[#245B78] hover:underline font-medium cursor-pointer"
                  >
                    Template CSV
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => document.getElementById('batch-file-input')?.click()}
                    className="text-[#245B78] hover:underline font-semibold cursor-pointer"
                  >
                    Unggah File
                  </button>
                  <input
                    id="batch-file-input"
                    type="file"
                    accept=".csv,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        onBatchFileUpload(file);
                      }
                    }}
                  />
                </div>
              </div>
              <textarea
                id="batchTextarea"
                rows={4}
                value={batchRawInput}
                onChange={(e) => onBatchRawInputChange(e.target.value)}
                placeholder={
                  batchSourceType === 'GEO'
                    ? 'Titik_1,-7.782921,110.367085\nTitik_2,-7.785000,110.370000'
                    : batchSourceType === 'UTM'
                    ? 'Titik_A,430215.4,9139540.2,49,S'
                    : 'Titik_TM3,295634.16,639344.25,49.1'
                }
                className="w-full p-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B] focus:border-[#245B78] resize-none drawer-scroll"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onProcessBatch}
                className="flex-1 h-10 px-3 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold uppercase tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Proses Batch</span>
              </button>
              <button
                type="button"
                onClick={onClearBatch}
                disabled={batchList.length === 0 && !batchRawInput}
                className="h-10 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 disabled:text-slate-400 disabled:cursor-not-allowed text-[#142B3B] text-xs font-semibold transition-colors cursor-pointer"
              >
                Bersihkan
              </button>
            </div>
          </div>
        </div>

        {/* In 2-column desktop mode, 03 / Riwayat Titik sits directly in the left column below 01 / Input */}
        {isConverterTwoColumnDesktop && (
          <div className="py-4">
            <div className="px-5 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                  03 / Riwayat Titik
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

      {/* RIGHT COLUMN IN 2-COL MODE (OR MIDDLE IN 1-COL MODE): 02 / HASIL BATCH */}
      <div
        className={
          isConverterTwoColumnDesktop
            ? showBatchMap
              ? 'lg:col-span-7 divide-y divide-[#DDE4EA] min-w-0'
              : 'lg:col-span-8 divide-y divide-[#DDE4EA] min-w-0'
            : 'divide-y divide-[#DDE4EA] min-w-0'
        }
      >
        <div className="py-4 flex flex-col min-w-0">
          <div className="px-5 pb-3 border-b border-[#DDE4EA] flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775] whitespace-nowrap">
              02 / Hasil Batch ({batchList.length})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showBatchMap}
                onClick={onToggleBatchMap}
                className={`hidden lg:inline-flex h-9 px-2.5 rounded-[4px] border text-xs font-semibold transition-colors items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  showBatchMap
                    ? 'border-[#245B78] bg-[#245B78] text-white hover:bg-[#142B3B]'
                    : 'border-slate-300 bg-white text-[#245B78] hover:bg-[#F2F5F7] hover:text-[#142B3B]'
                }`}
                title={showBatchMap ? 'Sembunyikan peta hasil batch' : 'Tampilkan seluruh titik batch di peta'}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{showBatchMap ? 'Tutup Peta' : 'Tampilkan Peta'}</span>
              </button>
              <button
                type="button"
                onClick={() => onViewActiveOnMap()}
                disabled={batchList.length === 0}
                className="lg:hidden h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Lihat di Peta</span>
              </button>
              <button
                type="button"
                onClick={onCopyBatchToExcel}
                disabled={batchList.length === 0}
                className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedField === 'batch_excel' ? 'Disalin' : 'Excel'}
              </button>
              <button
                type="button"
                onClick={onDownloadCSV}
                disabled={batchList.length === 0}
                className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => onDownloadDXF('TM3')}
                disabled={batchList.length === 0}
                className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              >
                DXF
              </button>
            </div>
          </div>

          {batchList.length === 0 ? (
            <div className="px-5 py-6 text-xs text-[#556775]">
              Belum ada data batch. Tempel koordinat atau unggah file CSV/TXT di kolom kiri untuk menampilkan tabel hasil konversi.
            </div>
          ) : (
            <div className="w-full overflow-x-auto max-h-[calc(100vh-220px)] overflow-y-auto drawer-scroll">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-[#F2F5F7] border-b border-[#DDE4EA]">
                  <tr className="text-[11px] font-sans font-semibold text-[#556775]">
                    <th scope="col" className="py-2.5 pl-5 pr-3 whitespace-nowrap">
                      Nama / Titik
                    </th>
                    <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                      Input
                    </th>
                    <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                      TM-3° (Zona / X / Y)
                    </th>
                    <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                      UTM (Zona / E / N)
                    </th>
                    <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                      WGS84 (Lat / Lon)
                    </th>
                    <th scope="col" className="py-2.5 pl-2 pr-4 w-12 text-right">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE4EA] text-xs">
                  {batchList.map((item) => {
                    const isFocusable =
                      item.isValid && item.lat !== null && item.lon !== null;
                    return (
                      <tr
                        key={item.id}
                        tabIndex={isFocusable ? 0 : undefined}
                        onClick={() => {
                          if (isFocusable) onFocusBatchItem(item);
                        }}
                        onKeyDown={(e) => {
                          if (!isFocusable) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onFocusBatchItem(item);
                          }
                        }}
                        aria-label={
                          isFocusable ? `Fokus peta ke titik ${item.name}` : undefined
                        }
                        className="hover:bg-[#F2F5F7]/70 focus-visible:bg-[#F2F5F7] focus-visible:outline-2 focus-visible:outline-[#245B78] focus-visible:-outline-offset-2 cursor-pointer transition-colors align-top"
                      >
                        <td className="py-2.5 pl-5 pr-3 font-sans font-semibold text-[#142B3B] whitespace-nowrap">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#556775] max-w-[180px] break-words">
                          {item.inputRaw}
                        </td>
                        {item.isValid ? (
                          <>
                            <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                              <span className="text-[11px] font-semibold text-[#168C86] mr-1.5">
                                {item.tm3Zone}
                              </span>
                              <div>
                                <span className="text-[#556775]">X</span> {item.tm3X?.toFixed(4)}
                              </div>
                              <div>
                                <span className="text-[#556775]">Y</span> {item.tm3Y?.toFixed(4)}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                              <span className="text-[11px] font-semibold text-[#168C86] mr-1.5">
                                {item.utmZone}
                                {item.utmHemi}
                              </span>
                              <div>
                                <span className="text-[#556775]">E</span> {item.utmX?.toFixed(4)}
                              </div>
                              <div>
                                <span className="text-[#556775]">N</span> {item.utmY?.toFixed(4)}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                              <div>{item.lat?.toFixed(4)}</div>
                              <div>{item.lon?.toFixed(4)}</div>
                            </td>
                          </>
                        ) : (
                          <td colSpan={3} className="py-2.5 px-3 text-xs text-red-700 font-medium">
                            {item.error}
                          </td>
                        )}
                        <td className="py-1.5 pl-2 pr-4 text-right align-middle">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteBatchItem(item.id);
                            }}
                            aria-label={`Hapus titik batch ${item.name}`}
                            className="w-9 h-9 rounded-[4px] text-[#556775] hover:text-red-700 hover:bg-red-50 inline-flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* In 1-column mode (mobile < lg), 03 / Riwayat Titik renders at the bottom */}
        <div className={isConverterTwoColumnDesktop ? 'lg:hidden py-4' : 'py-4'}>
          <div className="px-5 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                03 / Riwayat Titik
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

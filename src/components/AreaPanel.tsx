import React, { useState } from 'react';
import { BidangTanah, GeographicCoord } from '../types';
import {
  Check,
  ChevronDown,
  Eye,
  FileDown,
  Plus,
  Trash2,
  Undo,
  UploadCloud,
  X,
} from 'lucide-react';

export interface ParcelAreaSummary {
  luasSqm: number;
  luasHa: number;
}

export interface AreaPanelProps {
  // Active parcel metrics
  activeParcelCoords: GeographicCoord[];
  activeParcelArea: ParcelAreaSummary;
  activeParcelPerimeter: number;

  // Digitizing state & toggles
  draftVertices: GeographicCoord[];
  draftNama: string;
  isDrafting: boolean;
  isSnapEnabled: boolean;
  isShowDimensions: boolean;
  onDraftNamaChange: (value: string) => void;
  onSnapEnabledChange: (checked: boolean) => void;
  onShowDimensionsChange: (checked: boolean) => void;
  onToggleDrafting: () => void;
  onUndoVertex: () => void;
  onSaveParcel: () => void;
  onCancelDrafting: () => void;
  onRemoveDraftVertex: (index: number) => void;

  // Manual coordinate entry
  luasCoordSystem: 'DD' | 'DMS' | 'UTM' | 'TM3';
  onLuasCoordSystemChange: (sys: 'DD' | 'DMS' | 'UTM' | 'TM3') => void;
  manualLat: string;
  manualLon: string;
  onManualLatChange: (value: string) => void;
  onManualLonChange: (value: string) => void;
  manualDmsLatDeg: string;
  manualDmsLatMin: string;
  manualDmsLatSec: string;
  manualDmsLatDir: 'LU' | 'LS';
  onManualDmsLatDegChange: (value: string) => void;
  onManualDmsLatMinChange: (value: string) => void;
  onManualDmsLatSecChange: (value: string) => void;
  onManualDmsLatDirChange: (value: 'LU' | 'LS') => void;
  manualDmsLonDeg: string;
  manualDmsLonMin: string;
  manualDmsLonSec: string;
  manualDmsLonDir: 'BT' | 'BB';
  onManualDmsLonDegChange: (value: string) => void;
  onManualDmsLonMinChange: (value: string) => void;
  onManualDmsLonSecChange: (value: string) => void;
  onManualDmsLonDirChange: (value: 'BT' | 'BB') => void;
  manualUtmX: string;
  manualUtmY: string;
  manualUtmZone: string;
  manualUtmHemi: 'N' | 'S';
  onManualUtmXChange: (value: string) => void;
  onManualUtmYChange: (value: string) => void;
  onManualUtmZoneChange: (value: string) => void;
  onManualUtmHemiChange: (value: 'N' | 'S') => void;
  manualTm3X: string;
  manualTm3Y: string;
  manualTm3Zone: string;
  onManualTm3XChange: (value: string) => void;
  onManualTm3YChange: (value: string) => void;
  onManualTm3ZoneChange: (value: string) => void;
  onTambahTitikManual: () => void;
  onDownloadTemplateLuas: (format: 'csv' | 'txt') => void;
  onImportLuasBatch: (e: React.ChangeEvent<HTMLInputElement>) => void;

  // Saved parcels
  polygons: BidangTanah[];
  selectedPolygonId: string | null;
  onLoadParcel: (parcel: BidangTanah) => void;
  onExportParcelPDF: (parcel: BidangTanah) => void;
  onDeleteParcel: (id: string) => void;
}

export default function AreaPanel({
  activeParcelCoords,
  activeParcelArea,
  activeParcelPerimeter,
  draftVertices,
  draftNama,
  isDrafting,
  isSnapEnabled,
  isShowDimensions,
  onDraftNamaChange,
  onSnapEnabledChange,
  onShowDimensionsChange,
  onToggleDrafting,
  onUndoVertex,
  onSaveParcel,
  onCancelDrafting,
  onRemoveDraftVertex,
  luasCoordSystem,
  onLuasCoordSystemChange,
  manualLat,
  manualLon,
  onManualLatChange,
  onManualLonChange,
  manualDmsLatDeg,
  manualDmsLatMin,
  manualDmsLatSec,
  manualDmsLatDir,
  onManualDmsLatDegChange,
  onManualDmsLatMinChange,
  onManualDmsLatSecChange,
  onManualDmsLatDirChange,
  manualDmsLonDeg,
  manualDmsLonMin,
  manualDmsLonSec,
  manualDmsLonDir,
  onManualDmsLonDegChange,
  onManualDmsLonMinChange,
  onManualDmsLonSecChange,
  onManualDmsLonDirChange,
  manualUtmX,
  manualUtmY,
  manualUtmZone,
  manualUtmHemi,
  onManualUtmXChange,
  onManualUtmYChange,
  onManualUtmZoneChange,
  onManualUtmHemiChange,
  manualTm3X,
  manualTm3Y,
  manualTm3Zone,
  onManualTm3XChange,
  onManualTm3YChange,
  onManualTm3ZoneChange,
  onTambahTitikManual,
  onDownloadTemplateLuas,
  onImportLuasBatch,
  polygons,
  selectedPolygonId,
  onLoadParcel,
  onExportParcelPDF,
  onDeleteParcel,
}: AreaPanelProps) {
  const [isManualImportOpen, setIsManualImportOpen] = useState<boolean>(false);

  return (
    <section
      role="tabpanel"
      aria-label="Panel Hitung Luas Bidang"
      className="divide-y divide-[#DDE4EA]"
    >
      {/* 01 / PENGUKURAN BIDANG (Flat Strip, Zero Cards) */}
      <div className="px-5 py-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-[#647786]">
            Pengukuran Bidang
          </span>
          <span
            className={`font-mono text-[11px] font-semibold ${
              draftVertices.length > 0 ? 'text-[#245B78]' : 'text-[#647786]'
            }`}
          >
            {isDrafting
              ? draftVertices.length > 0
                ? 'Draft Aktif'
                : 'Siap Digitasi'
              : 'Mode Pratinjau'}
          </span>
        </div>

        {/* Flat Teal-Accented Readout Strip (#F2F5F7 + border-l-[3px] #168C86) */}
        <div className="border-l-[3px] border-[#168C86] bg-[#F2F5F7] px-3.5 py-3 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="block font-mono text-[10px] uppercase text-[#647786]">
                Luas Bidang
              </span>
              <span className="font-mono text-xl font-bold text-[#245B78]">
                {activeParcelArea.luasSqm.toLocaleString('id-ID', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="font-mono text-xs text-[#647786] ml-1">m²</span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#142B3B]">
              {activeParcelArea.luasHa.toFixed(4)} Ha
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#CBD6DE]/60">
            <div>
              <span className="block font-mono text-[10px] uppercase text-[#647786]">
                Keliling
              </span>
              <span className="font-mono text-sm font-semibold text-[#142B3B]">
                {activeParcelPerimeter.toLocaleString('id-ID', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="font-mono text-xs text-[#647786] ml-1">m</span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-[#647786]">
                Titik Batas
              </span>
              <span className="font-mono text-sm font-semibold text-[#142B3B]">
                {activeParcelCoords.length}
              </span>
              <span className="font-mono text-xs text-[#647786] ml-1">titik</span>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="inParcelName"
            className="block text-xs font-medium text-[#647786] mb-1"
          >
            Label Bidang (Opsional)
          </label>
          <input
            id="inParcelName"
            type="text"
            value={draftNama}
            onChange={(e) => onDraftNamaChange(e.target.value)}
            placeholder="Contoh: Persil 04 — Gowongan"
            className="w-full h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-sm text-[#142B3B] focus:border-[#245B78]"
          />
        </div>

        {/* Digitization Primary Controls */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={isDrafting}
            onClick={onToggleDrafting}
            className={`h-10 px-3 rounded-[4px] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              isDrafting
                ? 'bg-[#245B78] hover:bg-[#142B3B] text-white'
                : 'border border-[#245B78] bg-white hover:bg-[#F2F5F7] text-[#245B78]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isDrafting ? 'Digitasi: Aktif' : 'Mulai Digitasi'}</span>
          </button>

          <button
            type="button"
            onClick={onUndoVertex}
            disabled={draftVertices.length === 0}
            className="h-10 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed text-[#142B3B] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Undo className="w-4 h-4" />
            <span>Undo Titik</span>
          </button>

          <button
            type="button"
            onClick={onSaveParcel}
            disabled={draftVertices.length < 3}
            className="h-10 px-3 rounded-[4px] bg-[#142B3B] hover:bg-[#245B78] disabled:bg-[#F2F5F7] disabled:text-[#647786] disabled:border disabled:border-[#DDE4EA] disabled:cursor-not-allowed text-white font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Simpan Bidang</span>
          </button>

          <button
            type="button"
            onClick={onCancelDrafting}
            disabled={draftVertices.length === 0}
            className="h-10 px-3 rounded-[4px] border border-red-200 bg-white hover:bg-red-50 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed text-red-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Batalkan Digitasi</span>
          </button>
        </div>

        {/* Compact Snapping & Dimensions Toggles (single row below digitization controls) */}
        <div className="flex items-center justify-between gap-3 py-1 border-t border-[#DDE4EA]/70 pt-2.5 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#142B3B] font-medium">
            <input
              type="checkbox"
              checked={isSnapEnabled}
              onChange={(e) => onSnapEnabledChange(e.target.checked)}
              className="rounded-[3px] accent-[#245B78]"
            />
            <span>Snap Titik</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#142B3B] font-medium">
            <input
              type="checkbox"
              checked={isShowDimensions}
              onChange={(e) => onShowDimensionsChange(e.target.checked)}
              className="rounded-[3px] accent-[#245B78]"
            />
            <span>Dimensi Sisi</span>
          </label>
        </div>

        {/* Collapsible Manual Coordinate Entry & Import TXT/CSV for Parcel Vertices */}
        <div className="pt-2 border-t border-[#DDE4EA]">
          <button
            type="button"
            aria-expanded={isManualImportOpen}
            aria-controls="areaManualImportSection"
            onClick={() => setIsManualImportOpen((prev) => !prev)}
            className="w-full py-1.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#142B3B] hover:text-[#245B78] transition-colors cursor-pointer"
          >
            <span>Tambah Titik Manual / Impor CSV/TXT</span>
            <ChevronDown
              className={`w-4 h-4 text-[#647786] shrink-0 transition-transform duration-150 ${
                isManualImportOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isManualImportOpen && (
            <div id="areaManualImportSection" className="pt-2.5 space-y-2.5">
              <div className="flex items-center justify-end gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onDownloadTemplateLuas('csv')}
                  className="text-[#245B78] hover:underline font-medium cursor-pointer"
                >
                  Template CSV
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => onDownloadTemplateLuas('txt')}
                  className="text-[#245B78] hover:underline font-medium cursor-pointer"
                >
                  TXT
                </button>
              </div>

          {/* Flat Underline Coordinate System Selector for Manual Vertex Entry */}
          <div className="grid grid-cols-4 border-b border-[#DDE4EA]">
            {[
              { id: 'DD', label: 'WGS84' },
              { id: 'DMS', label: 'DMS' },
              { id: 'UTM', label: 'UTM' },
              { id: 'TM3', label: 'TM-3°' },
            ].map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() =>
                  onLuasCoordSystemChange(sys.id as 'DD' | 'DMS' | 'UTM' | 'TM3')
                }
                className={`pb-1.5 text-xs font-sans transition-colors cursor-pointer ${
                  luasCoordSystem === sys.id
                    ? 'font-semibold text-[#245B78] border-b-2 border-[#245B78]'
                    : 'font-medium text-[#647786] hover:text-[#142B3B] border-b-2 border-transparent'
                }`}
              >
                {sys.label}
              </button>
            ))}
          </div>

          {luasCoordSystem === 'DD' && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                aria-label="Lintang Titik Baru"
                value={manualLat}
                onChange={(e) => onManualLatChange(e.target.value.replace(',', '.'))}
                placeholder="Lat: -7.7829"
                className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <input
                type="text"
                aria-label="Bujur Titik Baru"
                value={manualLon}
                onChange={(e) => onManualLonChange(e.target.value.replace(',', '.'))}
                placeholder="Lon: 110.3671"
                className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
            </div>
          )}

          {luasCoordSystem === 'DMS' && (
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="number"
                  placeholder="Lat D"
                  value={manualDmsLatDeg}
                  onChange={(e) => onManualDmsLatDegChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <input
                  type="number"
                  placeholder="M"
                  value={manualDmsLatMin}
                  onChange={(e) => onManualDmsLatMinChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="S"
                  value={manualDmsLatSec}
                  onChange={(e) => onManualDmsLatSecChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <select
                  value={manualDmsLatDir}
                  onChange={(e) => onManualDmsLatDirChange(e.target.value as 'LU' | 'LS')}
                  className="h-8 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                >
                  <option value="LS">LS</option>
                  <option value="LU">LU</option>
                </select>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="number"
                  placeholder="Lon D"
                  value={manualDmsLonDeg}
                  onChange={(e) => onManualDmsLonDegChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <input
                  type="number"
                  placeholder="M"
                  value={manualDmsLonMin}
                  onChange={(e) => onManualDmsLonMinChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="S"
                  value={manualDmsLonSec}
                  onChange={(e) => onManualDmsLonSecChange(e.target.value)}
                  className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                />
                <select
                  value={manualDmsLonDir}
                  onChange={(e) => onManualDmsLonDirChange(e.target.value as 'BT' | 'BB')}
                  className="h-8 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                >
                  <option value="BT">BT</option>
                  <option value="BB">BB</option>
                </select>
              </div>
            </div>
          )}

          {luasCoordSystem === 'UTM' && (
            <div className="grid grid-cols-4 gap-1.5">
              <input
                type="text"
                placeholder="Easting"
                value={manualUtmX}
                onChange={(e) => onManualUtmXChange(e.target.value.replace(',', '.'))}
                className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <input
                type="text"
                placeholder="Northing"
                value={manualUtmY}
                onChange={(e) => onManualUtmYChange(e.target.value.replace(',', '.'))}
                className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <input
                type="number"
                placeholder="Zona"
                value={manualUtmZone}
                onChange={(e) => onManualUtmZoneChange(e.target.value)}
                className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <select
                value={manualUtmHemi}
                onChange={(e) => onManualUtmHemiChange(e.target.value as 'N' | 'S')}
                className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              >
                <option value="S">Selatan (S)</option>
                <option value="N">Utara (N)</option>
              </select>
            </div>
          )}

          {luasCoordSystem === 'TM3' && (
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="text"
                placeholder="X (Easting)"
                value={manualTm3X}
                onChange={(e) => onManualTm3XChange(e.target.value.replace(',', '.'))}
                className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <input
                type="text"
                placeholder="Y (Northing)"
                value={manualTm3Y}
                onChange={(e) => onManualTm3YChange(e.target.value.replace(',', '.'))}
                className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
              <input
                type="text"
                placeholder="Zona (49.1)"
                value={manualTm3Zone}
                onChange={(e) => onManualTm3ZoneChange(e.target.value)}
                className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onTambahTitikManual}
              className="h-9 px-3 rounded-[4px] border border-[#245B78] bg-white hover:bg-[#F2F5F7] text-[#245B78] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Tambah Titik</span>
            </button>

            <label className="h-9 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-[#142B3B] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
              <UploadCloud className="w-3.5 h-3.5 text-[#245B78]" />
              <span>Import TXT/CSV</span>
              <input
                type="file"
                accept=".txt,.csv"
                className="hidden"
                onChange={onImportLuasBatch}
              />
            </label>
          </div>
          </div>
          )}
        </div>
      </div>

      {/* 02 / TITIK BATAS (Flat List) */}
      <div className="py-4">
        <div className="px-5 mb-2 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-[#647786]">
            Titik Batas
          </span>
          <span className="font-mono text-xs text-[#647786]">
            {activeParcelCoords.length} titik
          </span>
        </div>
        <div className="divide-y divide-[#DDE4EA] max-h-48 overflow-y-auto drawer-scroll">
          {activeParcelCoords.length === 0 ? (
            <div className="px-5 py-4 text-xs text-[#647786]">
              Belum ada titik batas. Klik pada peta, gunakan tombol{' '}
              <strong className="font-semibold text-[#142B3B]">+ Tambah Titik</strong>, atau{' '}
              <strong className="font-semibold text-[#142B3B]">Import TXT/CSV</strong>.
            </div>
          ) : (
            activeParcelCoords.map((p, idx) => (
              <div
                key={idx}
                className="px-5 py-2 flex items-center justify-between gap-2 hover:bg-[#F2F5F7]/70"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#245B78] shrink-0">
                    P{idx + 1}
                  </span>
                  <div className="font-mono text-xs text-[#142B3B] truncate">
                    {p.lat.toFixed(6)}, {p.lon.toFixed(6)}
                  </div>
                </div>
                {isDrafting && (
                  <button
                    type="button"
                    onClick={() => onRemoveDraftVertex(idx)}
                    className="w-8 h-8 rounded-[4px] text-[#647786] hover:text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={`Hapus titik batas P${idx + 1}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 03 / BIDANG TERSIMPAN (Flat List) */}
      <div className="py-4">
        <div className="px-5 mb-2 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-[#647786]">
            Bidang Tersimpan
          </span>
          <span className="font-mono text-xs font-semibold text-[#245B78]">
            {polygons.length}
          </span>
        </div>
        <div className="divide-y divide-[#DDE4EA] max-h-56 overflow-y-auto drawer-scroll">
          {polygons.length === 0 ? (
            <div className="px-5 py-4 text-xs text-[#647786] leading-relaxed">
              Belum ada bidang tersimpan. Klik peta atau gunakan{' '}
              <strong className="font-semibold text-[#142B3B]">+ Tambah Titik</strong> /{' '}
              <strong className="font-semibold text-[#142B3B]">Import TXT/CSV</strong>{' '}
              minimal 3 titik, lalu tekan{' '}
              <strong className="font-semibold text-[#142B3B]">Simpan Bidang</strong>.
            </div>
          ) : (
            polygons.map((parcel) => (
              <div
                key={parcel.id}
                className={`px-5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                  selectedPolygonId === parcel.id
                    ? 'bg-[#F2F5F7] border-l-[3px] border-[#245B78]'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#142B3B] truncate">
                    {parcel.nama}
                  </p>
                  <p className="font-mono text-[11px] text-[#647786]">
                    {parcel.luasSqm.toLocaleString('id-ID', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    m² ({parcel.luasHa.toFixed(4)} Ha) · {parcel.coordinates.length} titik
                  </p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadParcel(parcel)}
                    className="w-9 h-9 rounded-[4px] text-[#245B78] hover:bg-[#F2F5F7] flex items-center justify-center cursor-pointer"
                    aria-label={`Muat bidang ${parcel.nama} ke peta`}
                    title="Tampilkan di peta"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportParcelPDF(parcel)}
                    className="w-9 h-9 rounded-[4px] text-[#168C86] hover:bg-[#EBF6F5] flex items-center justify-center cursor-pointer"
                    aria-label={`Ekspor laporan PDF bidang ${parcel.nama}`}
                    title="Export Laporan PDF"
                  >
                    <FileDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteParcel(parcel.id)}
                    className="w-9 h-9 rounded-[4px] text-[#647786] hover:text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    aria-label={`Hapus bidang ${parcel.nama}`}
                    title="Hapus bidang"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

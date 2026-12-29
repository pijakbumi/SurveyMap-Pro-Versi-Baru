import React from 'react';
import { Crosshair, Pentagon, PanelLeft, Info, BookOpen } from 'lucide-react';
import { GeographicCoord } from '../types';

interface SidebarNavProps {
  currentTab: 'CONVERTER' | 'HITUNG_LUAS';
  onTabChange: (tab: 'CONVERTER' | 'HITUNG_LUAS') => void;
  activeMapCoord: GeographicCoord | null;
  isInsideIndonesia: (lat: number, lon: number) => boolean;
  isInspectorOpen?: boolean;
  onToggleInspector?: () => void;
  onOpenSupport?: () => void;
  children?: React.ReactNode;
}

export default function SidebarNav({
  currentTab,
  onTabChange,
  isInspectorOpen = true,
  onToggleInspector,
  onOpenSupport,
}: SidebarNavProps) {
  return (
    <aside
      aria-label="Navigasi utama"
      className="hidden lg:flex w-16 shrink-0 bg-white border-r border-[#DDE4EA] flex-col items-center justify-between py-3 z-30 select-none"
    >
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Clean Typographic Brand Mark */}
        <div
          className="w-10 h-10 rounded-[4px] bg-[#142B3B] text-white flex flex-col items-center justify-center font-sans font-bold text-xs tracking-tight leading-none"
          title="SurveyMap Pro — Pijak Bumi"
        >
          <span>SM</span>
          <span className="text-[9px] font-mono text-[#5EEAD4]">PRO</span>
        </div>

        <div className="w-8 h-px bg-[#DDE4EA]" />

        {/* Mode Switcher (Left Blue Indicator Line, No Cards) */}
        <nav aria-label="Mode kerja utama" className="flex flex-col items-center w-full" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={currentTab === 'CONVERTER'}
            onClick={() => onTabChange('CONVERTER')}
            className={`relative w-full min-h-[44px] py-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentTab === 'CONVERTER'
                ? 'bg-[#F2F5F7] text-[#245B78] border-l-[3px] border-[#245B78]'
                : 'text-[#556775] hover:text-[#142B3B] hover:bg-slate-50 border-l-[3px] border-transparent'
            }`}
            title="Konversi Koordinat"
          >
            <Crosshair className="w-4 h-4" />
            <span className="text-[11px] font-sans font-semibold tracking-tight">Konversi</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={currentTab === 'HITUNG_LUAS'}
            onClick={() => onTabChange('HITUNG_LUAS')}
            className={`relative w-full min-h-[44px] py-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentTab === 'HITUNG_LUAS'
                ? 'bg-[#F2F5F7] text-[#245B78] border-l-[3px] border-[#245B78]'
                : 'text-[#556775] hover:text-[#142B3B] hover:bg-slate-50 border-l-[3px] border-transparent'
            }`}
            title="Hitung Luas Bidang"
          >
            <Pentagon className="w-4 h-4" />
            <span className="text-[11px] font-sans font-semibold tracking-tight">Luas</span>
          </button>
        </nav>
      </div>

      {/* Bottom Rail Actions */}
      <div className="flex flex-col items-center gap-1 w-full px-1.5">
        {onToggleInspector && currentTab === 'HITUNG_LUAS' && (
          <button
            type="button"
            aria-expanded={isInspectorOpen}
            aria-label="Tampilkan atau sembunyikan panel inspektor"
            title="Tampilkan/Sembunyikan Panel"
            onClick={onToggleInspector}
            className="w-full min-h-[44px] py-2.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
            <span className="text-[11px] font-sans font-medium">
              {isInspectorOpen ? 'Panel' : 'Buka'}
            </span>
          </button>
        )}

        <a
          href="/panduan/zona-utm-tm3/"
          aria-label="Panduan dan peta zona UTM serta TM-3 Indonesia"
          title="Panduan Zona UTM & TM-3°"
          className="w-full min-h-[44px] py-2.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-[11px] font-sans font-medium">Panduan</span>
        </a>

        {onOpenSupport && (
          <button
            type="button"
            aria-label="Informasi dan dukungan proyek SurveyMap Pro"
            title="Tentang & Dukung Proyek"
            onClick={onOpenSupport}
            className="w-full min-h-[44px] py-2.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span className="text-[11px] font-sans font-medium">Info</span>
          </button>
        )}
      </div>
    </aside>
  );
}

import React from 'react';
import { Crosshair, Pentagon, PanelLeft, Info } from 'lucide-react';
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
    <>
      {/* DESKTOP LEFT WHITE NAVIGATION RAIL (64px, Hidden on < lg) */}
      <aside
        aria-label="Rel instrumen utama"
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
              className={`relative w-full py-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                currentTab === 'CONVERTER'
                  ? 'bg-[#F2F5F7] text-[#245B78] border-l-[3px] border-[#245B78]'
                  : 'text-[#647786] hover:text-[#142B3B] hover:bg-slate-50 border-l-[3px] border-transparent'
              }`}
              title="Konversi Koordinat"
            >
              <Crosshair className="w-4 h-4" />
              <span className="text-[10px] font-sans font-semibold tracking-tight">Konversi</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={currentTab === 'HITUNG_LUAS'}
              onClick={() => onTabChange('HITUNG_LUAS')}
              className={`relative w-full py-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                currentTab === 'HITUNG_LUAS'
                  ? 'bg-[#F2F5F7] text-[#245B78] border-l-[3px] border-[#245B78]'
                  : 'text-[#647786] hover:text-[#142B3B] hover:bg-slate-50 border-l-[3px] border-transparent'
              }`}
              title="Hitung Luas Bidang"
            >
              <Pentagon className="w-4 h-4" />
              <span className="text-[10px] font-sans font-semibold tracking-tight">Luas</span>
            </button>
          </nav>
        </div>

        {/* Bottom Rail Actions */}
        <div className="flex flex-col items-center gap-1 w-full px-1.5">
          {onToggleInspector && (
            <button
              type="button"
              aria-expanded={isInspectorOpen}
              aria-label="Tampilkan atau sembunyikan panel inspektor"
              title="Tampilkan/Sembunyikan Panel"
              onClick={onToggleInspector}
              className="w-full py-2.5 rounded-[4px] text-[#647786] hover:text-[#245B78] hover:bg-[#F2F5F7] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <PanelLeft className="w-4 h-4" />
              <span className="text-[10px] font-sans font-medium">
                {isInspectorOpen ? 'Panel' : 'Buka'}
              </span>
            </button>
          )}

          {onOpenSupport && (
            <button
              type="button"
              aria-label="Informasi dan dukungan proyek SurveyMap Pro"
              title="Tentang & Dukung Proyek"
              onClick={onOpenSupport}
              className="w-full py-2.5 rounded-[4px] text-[#647786] hover:text-[#245B78] hover:bg-[#F2F5F7] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4" />
              <span className="text-[10px] font-sans font-medium">Info</span>
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE TOP WHITE BAR (< lg ONLY) — Zero Duplicate Mode Tabs */}
      <header className="lg:hidden h-12 bg-white border-b border-[#DDE4EA] px-3.5 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-2.5">
          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#142B3B] text-white font-sans font-bold text-xs tracking-tight">
            SM
          </span>
          <span className="font-sans font-bold text-sm tracking-tight text-[#142B3B]">
            SurveyMap Pro
          </span>
          <span className="font-mono text-[11px] text-[#245B78] font-medium">DGN95</span>
        </div>
        {onOpenSupport && (
          <button
            type="button"
            onClick={onOpenSupport}
            className="w-9 h-9 rounded-[4px] text-[#647786] hover:text-[#245B78] hover:bg-[#F2F5F7] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Informasi dan dukungan proyek"
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </header>
    </>
  );
}

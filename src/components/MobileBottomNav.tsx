import { Crosshair, Pentagon, Map } from 'lucide-react';

export type MobileViewMode = 'CONVERTER' | 'HITUNG_LUAS' | 'MAP';

interface MobileBottomNavProps {
  currentTab: 'CONVERTER' | 'HITUNG_LUAS';
  onTabChange: (tab: 'CONVERTER' | 'HITUNG_LUAS') => void;
  mobileView?: MobileViewMode;
  onMobileViewChange?: (view: MobileViewMode) => void;
}

export default function MobileBottomNav({
  currentTab,
  onTabChange,
  mobileView,
  onMobileViewChange,
}: MobileBottomNavProps) {
  const activeView: MobileViewMode = mobileView || currentTab;

  const handleSelect = (view: MobileViewMode) => {
    if (view === 'CONVERTER' || view === 'HITUNG_LUAS') {
      onTabChange(view);
    }
    if (onMobileViewChange) {
      onMobileViewChange(view);
    }
  };

  return (
    <nav
      aria-label="Navigasi utama seluler"
      className="lg:hidden h-[60px] bg-white border-t border-[#DDE4EA] z-40 grid grid-cols-3 shrink-0 select-none"
    >
      <button
        type="button"
        onClick={() => handleSelect('CONVERTER')}
        aria-current={activeView === 'CONVERTER' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 font-sans text-xs transition-colors cursor-pointer ${
          activeView === 'CONVERTER'
            ? 'font-semibold text-[#245B78] border-t-2 border-[#245B78]'
            : 'font-medium text-[#647786] border-t-2 border-transparent hover:text-[#142B3B]'
        }`}
      >
        <Crosshair className="w-4 h-4" />
        <span>Konversi</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('HITUNG_LUAS')}
        aria-current={activeView === 'HITUNG_LUAS' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 font-sans text-xs transition-colors cursor-pointer ${
          activeView === 'HITUNG_LUAS'
            ? 'font-semibold text-[#245B78] border-t-2 border-[#245B78]'
            : 'font-medium text-[#647786] border-t-2 border-transparent hover:text-[#142B3B]'
        }`}
      >
        <Pentagon className="w-4 h-4" />
        <span>Hitung Luas</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('MAP')}
        aria-current={activeView === 'MAP' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 font-sans text-xs transition-colors cursor-pointer ${
          activeView === 'MAP'
            ? 'font-semibold text-[#245B78] border-t-2 border-[#245B78]'
            : 'font-medium text-[#647786] border-t-2 border-transparent hover:text-[#142B3B]'
        }`}
      >
        <Map className="w-4 h-4" />
        <span>Peta</span>
      </button>
    </nav>
  );
}

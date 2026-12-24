import { ConversionHistoryItem } from '../types';
import { Trash2, ArrowUpRight, MapPin } from 'lucide-react';

interface CoordinateHistoryProps {
  historyList: ConversionHistoryItem[];
  onSelectHistory: (item: ConversionHistoryItem) => void;
  onViewOnMap?: (item: ConversionHistoryItem) => void;
  onDeleteHistory: (id: string) => void;
  onClearAll: () => void;
  embedded?: boolean;
}

export default function CoordinateHistory({
  historyList,
  onSelectHistory,
  onViewOnMap,
  onDeleteHistory,
  onClearAll,
  embedded = false,
}: CoordinateHistoryProps) {
  if (historyList.length === 0) {
    return (
      <div className="px-5 py-4 text-xs text-[#556775] font-sans">
        Belum ada titik tersimpan. Tekan <strong className="font-semibold text-[#142B3B]">Hitung</strong> atau <strong className="font-semibold text-[#142B3B]">Simpan</strong> untuk merekam riwayat koordinat.
      </div>
    );
  }

  const formatTimeShort = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch {
      return '';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'GEO':
        return 'WGS84';
      case 'DMS':
        return 'DMS';
      case 'UTM':
        return 'UTM';
      case 'TM3':
        return 'TM-3°';
      default:
        return type;
    }
  };

  return (
    <div className="w-full">
      {!embedded && (
        <div className="px-5 pb-2 flex items-center justify-between border-b border-[#DDE4EA]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
              03 / Riwayat Titik
            </span>
            <span className="font-mono text-xs font-semibold text-[#245B78]">
              {historyList.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClearAll}
            disabled={historyList.length === 0}
            className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Hapus Semua
          </button>
        </div>
      )}

      <div className="divide-y divide-[#DDE4EA] max-h-64 overflow-y-auto drawer-scroll">
        {historyList.map((item, index) => {
          const itemLabel = `Titik #${historyList.length - index} (${getTypeLabel(item.inputType)})`;
          const tm3Summary =
            item.tm3 && typeof item.tm3.x === 'number' && typeof item.tm3.y === 'number'
              ? `TM-3° ${item.tm3.zone}: ${item.tm3.x.toFixed(4)}, ${item.tm3.y.toFixed(4)}`
              : item.inputDescription;

          return (
            <div
              key={item.id}
              className="px-5 py-2.5 flex items-center justify-between gap-2 hover:bg-[#F2F5F7]/70 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-[#142B3B] font-sans truncate">
                    {itemLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#556775] shrink-0">
                    {formatTimeShort(item.timestamp)}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[#556775] truncate" title={tm3Summary}>
                  {tm3Summary}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {onViewOnMap && (
                  <button
                    type="button"
                    onClick={() => onViewOnMap(item)}
                    aria-label={`Lihat ${itemLabel} di peta`}
                    title="Lihat di Peta"
                    className="lg:hidden h-10 px-2.5 rounded-[4px] text-[#245B78] hover:bg-[#F2F5F7] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Lihat di Peta</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSelectHistory(item)}
                  aria-label={`Muat koordinat ${itemLabel} ke form`}
                  title="Muat ke form"
                  className="w-10 h-10 rounded-[4px] text-[#245B78] hover:bg-[#F2F5F7] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteHistory(item.id)}
                  aria-label={`Hapus riwayat ${itemLabel}`}
                  title="Hapus"
                  className="w-10 h-10 rounded-[4px] text-[#556775] hover:text-red-700 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

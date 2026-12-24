import React, { useEffect } from 'react';
import { X, Heart, ExternalLink } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supportModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#DDE4EA] rounded-[6px] w-full max-w-md shadow-xl overflow-hidden text-[#142B3B]">
        <div className="px-5 py-4 border-b border-[#DDE4EA] flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#245B78] font-semibold">
              Pijak Bumi · Tentang &amp; Dukungan
            </p>
            <h2 id="supportModalTitle" className="font-sans text-base font-bold text-[#142B3B]">
              SurveyMap Pro
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog informasi dan dukungan"
            className="w-10 h-10 rounded-[4px] text-[#556775] hover:bg-[#F2F5F7] hover:text-[#245B78] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-sm text-[#142B3B] leading-relaxed font-sans">
          <p className="font-semibold">
            Instrumen kerja survei dan pemetaan yang dirancang untuk keterbacaan lapangan dan presisi pengukuran.
          </p>
          <p className="text-xs text-[#556775]">
            Setiap kontribusi yang Anda berikan digunakan untuk mengembangkan fitur baru, meningkatkan kualitas aplikasi, dan menjaga proyek Pijak Bumi tetap berjalan bagi rekan-rekan surveyor di lapangan.
          </p>
          <div className="text-xs text-[#556775] bg-[#F2F5F7] border border-[#DDE4EA] rounded-[4px] p-3">
            Catatan teknis: Hasil konversi dan luas bidang bersifat alat bantu kerja lapangan. Untuk kebutuhan pendaftaran tanah resmi, verifikasi kembali terhadap titik ikat dan ketentuan teknis yang berlaku.
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#DDE4EA] bg-[#F2F5F7]/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-[#142B3B] font-sans text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
          <a
            href="https://trakteer.id/pijakbumi/tip"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="h-10 px-4 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 fill-white" />
            <span>Dukung via Trakteer</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

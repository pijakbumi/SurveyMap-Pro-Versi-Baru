import { Instagram, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="px-5 py-2.5 bg-white border-t border-[#DDE4EA] flex flex-col gap-1.5 shrink-0 z-10">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#647786]">
        <span>WGS84 / DGN95</span>
        <span>k0=0.9999 · TM-3°</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#DDE4EA]/60 text-[11px] font-sans text-[#647786]">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#142B3B]">Pijak Bumi</span>
          <a
            href="https://instagram.com/pijak.bumi_"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#647786] hover:text-[#245B78] transition-colors"
          >
            <Instagram className="w-3 h-3" />
            <span>@pijak.bumi_</span>
          </a>
          <a
            href="mailto:pijakbumi.dev@gmail.com"
            className="inline-flex items-center gap-1 text-[#647786] hover:text-[#245B78] transition-colors"
          >
            <Mail className="w-3 h-3" />
            <span>Email</span>
          </a>
        </div>
        <span className="font-mono text-[10px] text-[#647786]">© 2026</span>
      </div>
    </footer>
  );
}

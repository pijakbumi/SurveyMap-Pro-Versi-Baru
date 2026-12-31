import { BookOpen, Instagram, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="px-5 py-2 bg-white border-t border-[#DDE4EA] flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-[#556775] shrink-0 z-10">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-[#142B3B]">Pijak Bumi</span>
        <a
          href="https://instagram.com/pijak.bumi_"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 py-1.5 px-1.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] transition-colors"
        >
          <Instagram className="w-3.5 h-3.5" />
          <span>@pijak.bumi_</span>
        </a>
        <a
          href="mailto:pijakbumi.dev@gmail.com"
          className="inline-flex items-center gap-1 py-1.5 px-1.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Email</span>
        </a>
        <a
          href="/panduan/zona-utm-tm3/"
          className="inline-flex items-center gap-1 py-1.5 px-1.5 rounded-[4px] text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Panduan</span>
        </a>
      </div>
      <span className="font-mono text-[11px] text-[#556775]">© 2026</span>
    </footer>
  );
}

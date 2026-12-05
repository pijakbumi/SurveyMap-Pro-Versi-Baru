import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Remove Riwayat Konversi
riwayat_target = r"\s*\{/\* Integrated Riwayat Konversi inside the Same Parameter Input Card \*/\}\s*\{currentAppTab === 'CONVERTER' && \(\s*<div className=\"border-t border-slate-200/80 pt-3 space-y-2\">[\s\S]*?</div>\s*\)\}"
content = re.sub(riwayat_target, "", content)

# 2. Update Daftar Hasil Konversi Batch title
batch_target = """                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2 tracking-wide uppercase">
                          <FileSpreadsheet className="w-4 h-4 text-[#1B3F79]" />
                          Daftar Hasil Konversi Batch ({batchList.length} Titik)
                        </h3>"""
batch_replace = """                      <div className="space-y-1">
                        <h3 className={`text-xs font-bold text-slate-900 tracking-wide uppercase leading-tight flex ${isBatchMapHidden ? 'flex-row items-center gap-1.5' : 'flex-col gap-0.5'}`}>
                          <span>Daftar Hasil Konversi Batch</span>
                          <span className="opacity-80">({batchList.length} Titik)</span>
                        </h3>"""
content = content.replace(batch_target, batch_replace)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Applied fixes.")

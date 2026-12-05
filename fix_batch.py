import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Wajib Dipilih
content = content.replace(
    '<span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Wajib Dipilih</span>',
    '<span className="text-[10px] text-slate-500 font-bold">Wajib Dipilih</span>'
)

# 2. Deteksi Pemisah Otomatis
content = content.replace(
    '<span className="text-[9px] text-[#1B3F79] font-extrabold bg-[#E9EEF2] px-1.5 py-0.5 rounded border border-[#D1DCE3]">Deteksi Pemisah Otomatis</span>',
    '<span className="text-[9px] text-[#1B3F79] font-extrabold">Deteksi Pemisah Otomatis</span>'
)

# 3. Placeholders
placeholder_old = """                      placeholder={
                        batchSourceType === 'GEO'
                          ? "-6.1754, 106.8272, Monas\\n-6.1931, 106.8218, Bundaran HI"
                          : batchSourceType === 'UTM'
                          ? "702051.4, 9317052.2, 48, S, Titik A\\n702111.2, 9317112.5, 48, S, Titik B"
                          : "202051.4, 1517052.2, 48.2, Monas TM3"
                      }"""
placeholder_new = """                      placeholder={
                        batchSourceType === 'GEO'
                          ? "Monas, -6.1754, 106.8272\\nBundaran HI, -6.1931, 106.8218"
                          : batchSourceType === 'UTM'
                          ? "Titik A, 702051.4, 9317052.2, 48, S\\nTitik B, 702111.2, 9317112.5, 48, S"
                          : "Monas TM3, 202051.4, 1517052.2, 48.2"
                      }"""
content = content.replace(placeholder_old, placeholder_new)

# 4. Format list
format_old = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">Lat, Lon, [Nama]</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">Easting, Northing, Zona, Hemisfer, [Nama]</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">Easting, Northing, Zona_TM3, [Nama]</code></li>
                      </ul>"""
format_new = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Lat, Lon</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Easting, Northing, Zona, Hemisfer</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Easting, Northing, Zona_TM3</code></li>
                      </ul>"""
content = content.replace(format_old, format_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updated batch text!")

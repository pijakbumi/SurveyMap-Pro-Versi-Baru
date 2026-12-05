import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-[#1B3F79] hover:bg-slate-50 text-[#1B3F79] text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-[#1B3F79]" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                        </div>
                      </div>"""

replacement = """                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-[#1B3F79] hover:bg-slate-50 text-[#1B3F79] text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-[#1B3F79]" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 font-bold leading-normal space-y-1 pt-2 mt-1 border-t border-slate-200/50">
                        <p className="text-slate-700 font-extrabold text-[11px]">Format Kolom Import:</p>
                        <ul className="list-disc list-inside space-y-0.5 font-sans">
                          <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Lat,Lon</code></li>
                          <li><strong className="text-slate-800">UTM</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Easting,Northing,Zona,Hemisfer</code></li>
                          <li><strong className="text-slate-800">TM-3°</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Easting,Northing,Zona_TM3</code></li>
                        </ul>
                      </div>"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Format UI added successfully!")
else:
    print("Target not found.")

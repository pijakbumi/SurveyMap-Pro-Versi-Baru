with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-700 text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-slate-500" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                        </div>"""

replacement = """                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-[#1B3F79] hover:bg-slate-50 text-[#1B3F79] text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-[#1B3F79]" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                        </div>"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Style updated successfully!")
else:
    print("Target not found.")

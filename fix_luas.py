import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={handleTambahTitikManual}
                          className="bg-white border-2 border-[#1B3F79] hover:bg-slate-50 text-[#1B3F79] text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#1B3F79]" />
                          Tambah Titik
                        </button>
                        
                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-700 text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-slate-500" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                          <div className="flex items-center justify-center gap-2 w-full">
                            <span className="text-[9px] text-slate-500 font-bold">Unduh Template:</span>
                            <button 
                              type="button" 
                              onClick={() => handleDownloadTemplateLuas('csv')}
                              className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                            >
                              <FileDown className="w-3 h-3" /> CSV
                            </button>
                            <span className="text-[9px] text-slate-300">|</span>
                            <button 
                              type="button" 
                              onClick={() => handleDownloadTemplateLuas('txt')}
                              className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                            >
                              <FileDown className="w-3 h-3" /> TXT
                            </button>
                          </div>
                        </div>
                      </div>"""

replacement = """                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={handleTambahTitikManual}
                            className="bg-white border-2 border-[#1B3F79] hover:bg-slate-50 text-[#1B3F79] text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#1B3F79]" />
                            Tambah Titik
                          </button>
                          
                          <div className="flex items-center justify-center gap-2 w-full">
                            <span className="text-[9px] text-slate-500 font-bold">Unduh Template:</span>
                            <button 
                              type="button" 
                              onClick={() => handleDownloadTemplateLuas('csv')}
                              className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                            >
                              <FileDown className="w-3 h-3" /> CSV
                            </button>
                            <span className="text-[9px] text-slate-300">|</span>
                            <button 
                              type="button" 
                              onClick={() => handleDownloadTemplateLuas('txt')}
                              className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                            >
                              <FileDown className="w-3 h-3" /> TXT
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-1.5">
                          <label className="bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-700 text-[10px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm w-full">
                            <UploadCloud className="w-3.5 h-3.5 text-slate-500" />
                            Import TXT/CSV
                            <input type="file" accept=".txt,.csv" className="hidden" onChange={handleImportLuasBatch} />
                          </label>
                        </div>
                      </div>"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced successfully")
else:
    print("Target not found. Doing regex...")
    new_content, count = re.subn(re.escape(target), replacement, content)
    if count > 0:
        with open('src/App.tsx', 'w') as f:
            f.write(new_content)
        print("Replaced via regex successfully")
    else:
        print("Still not found.")

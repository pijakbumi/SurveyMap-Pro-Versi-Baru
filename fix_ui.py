with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                          <div className="flex flex-col items-center justify-center gap-1.5 mt-1 text-center">
                            <div className="text-[8.5px] text-slate-500 font-bold leading-tight">
                              Format: <code className="bg-slate-100 text-slate-700 px-1 rounded font-mono">[Nama Titik], ...Koordinat</code>
                            </div>
                            <div className="flex flex-wrap justify-center gap-1.5">
                              <span className="text-[9px] text-slate-500 font-bold">Unduh Template:</span>
                              <button 
                                type="button" 
                                onClick={() => handleDownloadTemplateLuas('csv')}
                                className="text-[9px] text-[#1B3F79] hover:underline font-bold self-center cursor-pointer flex items-center gap-0.5"
                              >
                                <FileDown className="w-3 h-3" /> CSV
                              </button>
                              <span className="text-[9px] text-slate-300">|</span>
                              <button 
                                type="button" 
                                onClick={() => handleDownloadTemplateLuas('txt')}
                                className="text-[9px] text-[#1B3F79] hover:underline font-bold self-center cursor-pointer flex items-center gap-0.5"
                              >
                                <FileDown className="w-3 h-3" /> TXT
                              </button>
                            </div>
                          </div>"""

replacement = """                          <div className="flex items-center justify-center gap-2 w-full">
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
                          </div>"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("UI updated successfully")

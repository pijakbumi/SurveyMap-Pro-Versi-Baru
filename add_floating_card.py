with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """              />
            </div>"""

replacement = """              />
              {currentAppTab === 'HITUNG_LUAS' && (isDrafting ? draftVertices.length > 0 : selectedPolygonId !== null) && (
                <div className="absolute bottom-6 left-6 z-[1000] bg-white/95 backdrop-blur-sm border border-slate-200 p-3.5 rounded-2xl shadow-xl pointer-events-none animate-fade-in min-w-[200px]">
                  {(() => {
                    const coords = isDrafting ? draftVertices : (polygons.find(p => p.id === selectedPolygonId)?.coordinates || []);
                    if (coords.length === 0) return null;
                    const area = calculateArea(coords);
                    const perimeter = calculatePerimeter(coords);
                    
                    return (
                      <>
                        <h4 className="text-xs font-black text-[#1B3F79] mb-1">Daftar Titik Batas ({coords.length} Titik)</h4>
                        {coords.length >= 3 && (
                          <div className="space-y-2 mt-3">
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-[10px] text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{Math.floor(area.luasSqm).toLocaleString('id-ID')} m²</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-[10px] text-slate-500 font-bold">Keliling</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2})} m</span>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

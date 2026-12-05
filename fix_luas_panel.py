import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """            {/* Daftar Titik Batas untuk Hitung Luas */}
            {currentAppTab === 'HITUNG_LUAS' && (isDrafting ? draftVertices.length > 0 : selectedPolygonId !== null) && (
                <div className="xl:col-span-4 flex flex-col xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">
              <div className="bg-white border border-[#D1DCE3] p-5 rounded-2xl shadow-xl animate-fade-in w-full flex flex-col h-full">
                  {(() => {
                    const coords = isDrafting ? draftVertices : (polygons.find(p => p.id === selectedPolygonId)?.coordinates || []);
                    if (coords.length === 0) return null;
                    const area = calculateArea(coords);
                    const perimeter = calculatePerimeter(coords);
                    
                    return (
                      <>
                        <h4 className="text-sm font-black text-[#1B3F79] mb-2 uppercase tracking-wide border-b border-slate-100 pb-3">Daftar Titik Batas ({coords.length} Titik)</h4>
                        <div className="flex-1 overflow-y-auto pr-1 my-3 space-y-2 custom-scrollbar min-h-[200px]">"""

replacement = """            {/* Daftar Titik Batas untuk Hitung Luas */}
            {currentAppTab === 'HITUNG_LUAS' && (
              <div className="xl:col-span-4 flex flex-col xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">
                <div className="w-full flex flex-col h-full animate-fade-in px-1">
                  {(() => {
                    const coords = isDrafting ? draftVertices : (polygons.find(p => p.id === selectedPolygonId)?.coordinates || []);
                    
                    return (
                      <>
                        <h4 className="text-sm font-black text-[#1B3F79] mb-2 uppercase tracking-wide border-b border-slate-200 pb-3">Daftar Titik Batas {coords.length > 0 && `(${coords.length} Titik)`}</h4>
                        
                        {coords.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-slate-200 rounded-xl space-y-2 mt-2">
                            <p className="text-xs text-slate-500 font-bold">Belum ada titik batas.</p>
                            <p className="text-[10px] text-slate-400">Pilih mode gambar pada peta atau pilih dari daftar area tersimpan.</p>
                          </div>
                        ) : (
                          <>
                            <div className="flex-1 overflow-y-auto pr-1 my-3 space-y-2 custom-scrollbar min-h-[200px]">"""

if target in content:
    content = content.replace(target, replacement)
    print("Replaced first part successfully.")
else:
    print("Could not find first target.")

target2 = """                        {coords.length >= 3 && (
                          <div className="space-y-2 mt-3 border-t border-slate-100 pt-2">
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-xs text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{Math.floor(area.luasSqm).toLocaleString('id-ID')} m²</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-xs text-slate-500 font-bold">Keliling</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2})} m</span>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}"""

replacement2 = """                            {coords.length >= 3 && (() => {
                              const area = calculateArea(coords);
                              const perimeter = calculatePerimeter(coords);
                              return (
                                <div className="space-y-2 mt-3 border-t border-slate-200 pt-3">
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{Math.floor(area.luasSqm).toLocaleString('id-ID')} m²</span>
                                  </div>
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Keliling</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2})} m</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}"""

if target2 in content:
    content = content.replace(target2, replacement2)
    print("Replaced second part successfully.")
else:
    print("Could not find second target.")

target3 = """            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${(currentAppTab === 'CONVERTER' || (currentAppTab === 'HITUNG_LUAS' && (isDrafting ? draftVertices.length > 0 : selectedPolygonId !== null))) ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""

replacement3 = """            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${(currentAppTab === 'CONVERTER' || currentAppTab === 'HITUNG_LUAS') ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""

if target3 in content:
    content = content.replace(target3, replacement3)
    print("Replaced map wrapper successfully.")
else:
    print("Could not find map target.")

with open('src/App.tsx', 'w') as f:
    f.write(content)

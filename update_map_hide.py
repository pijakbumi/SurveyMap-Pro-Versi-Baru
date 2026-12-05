import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Add state variable
state_target = "  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(true);"
state_replacement = "  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(true);\n  const [isBatchMapHidden, setIsBatchMapHidden] = useState<boolean>(false);"
if state_target in content:
    content = content.replace(state_target, state_replacement)
else:
    print("Failed to find state target")

# 2. Update column span for left panel
panel_target = """              {currentAppTab === 'CONVERTER' && (
                <div className="xl:col-span-4 flex flex-col space-y-4 xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">"""
panel_replacement = """              {currentAppTab === 'CONVERTER' && (
                <div className={`${(activeTab === 'BATCH' && isBatchMapHidden) ? 'xl:col-span-12' : 'xl:col-span-4'} flex flex-col space-y-4 xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6`}>"""
if panel_target in content:
    content = content.replace(panel_target, panel_replacement)
else:
    print("Failed to find panel target")

# 3. Add toggle button and update header layout
header_target = """                    <div className="space-y-1">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2 tracking-wide uppercase">
                        <FileSpreadsheet className="w-4 h-4 text-[#1B3F79]" />
                        Daftar Hasil Konversi Batch ({batchList.length} Titik)
                      </h3>
                    <p className="text-[10px] text-slate-500 font-bold font-sans">
                      {batchList.filter(b => b.isValid).length} Sukses • {batchList.filter(b => !b.isValid).length} Gagal
                    </p>
                  </div>"""

header_replacement = """                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2 tracking-wide uppercase">
                          <FileSpreadsheet className="w-4 h-4 text-[#1B3F79]" />
                          Daftar Hasil Konversi Batch ({batchList.length} Titik)
                        </h3>
                        <p className="text-[10px] text-slate-500 font-bold font-sans">
                          {batchList.filter(b => b.isValid).length} Sukses • {batchList.filter(b => !b.isValid).length} Gagal
                        </p>
                      </div>
                      <button
                        onClick={() => setIsBatchMapHidden(!isBatchMapHidden)}
                        className={`p-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${isBatchMapHidden ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-[#1B3F79] hover:border-[#1B3F79]'}`}
                        title={isBatchMapHidden ? "Tampilkan Peta" : "Sembunyikan Peta (Tampilan Penuh)"}
                      >
                        {isBatchMapHidden ? <Map className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:block">{isBatchMapHidden ? 'Tampilkan Peta' : 'Hide Peta'}</span>
                      </button>
                    </div>"""
if header_target in content:
    content = content.replace(header_target, header_replacement)
else:
    print("Failed to find header target")

# 4. Conditionally render the Map
map_target = """            )}

            {/* Interactive Leaflet Map Visualizer */}
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""

map_replacement = """            )}

            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""
if map_target in content:
    content = content.replace(map_target, map_replacement)
else:
    print("Failed to find map target")

# 5. Close the map wrapper
map_end_target = """                )}
              </div>
            </div>
          </div>
        </main>
      )}"""

# Note: The map wrapper ends at the end of the `Interactive Leaflet Map Visualizer` block.
# Let's find exactly where it ends. We need to wrap it with `)}`.

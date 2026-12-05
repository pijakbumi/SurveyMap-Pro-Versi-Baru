import re

with open('target_utm.txt', 'r') as f:
    target = f.read()

replacement = """                  {/* UTM */}
                  {activeTab === 'UTM' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Easting (X)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">Meter</span>
                          </label>
                          <input
                            type="text"
                            value={utmX}
                            onChange={(e) => setUtmX(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 702000"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Northing (Y)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">Meter</span>
                          </label>
                          <input
                            type="text"
                            value={utmY}
                            onChange={(e) => setUtmY(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 9317000"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700">Zona UTM (1 - 60)</label>
                          <input
                            type="number"
                            min="1"
                            max="60"
                            value={utmZone}
                            onChange={(e) => setUtmZone(parseInt(e.target.value) || 48)}
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700">Hemisfer</label>
                          <select
                            value={utmHemi}
                            onChange={(e) => setUtmHemi(e.target.value as 'N' | 'S')}
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent"
                          >
                            <option value="N">Utara (N)</option>
                            <option value="S">Selatan (S)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
"""

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

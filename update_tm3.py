import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_tm3 = """                  {/* TM-3 */}
                  {activeTab === 'TM3' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <div className="space-y-1.5 flex-1">
                          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                            <span>Easting (X)</span>
                            <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">m</span>
                          </label>
                          <input
                            type="text"
                            value={tm3X}
                            onChange={(e) => setTm3X(e.target.value.replace(',', '.'))}
                            placeholder="202000"
                            className="w-full high-glare-input rounded-xl px-2.5 py-2.5 text-sm font-mono"
                          />
                        </div>
                        <div className="space-y-1.5 flex-1">
                          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                            <span>Northing (Y)</span>
                            <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">m</span>
                          </label>
                          <input
                            type="text"
                            value={tm3Y}
                            onChange={(e) => setTm3Y(e.target.value.replace(',', '.'))}
                            placeholder="1517000"
                            className="w-full high-glare-input rounded-xl px-2.5 py-2.5 text-sm font-mono"
                          />
                        </div>
                        <div className="space-y-1.5 w-full sm:w-[88px] shrink-0">
                          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                            <span>Zona</span>
                            <span className="text-[10px] opacity-0 px-1.5 py-0.5 border border-transparent">m</span>
                          </label>
                          <input
                            type="text"
                            value={tm3Zone}
                            onChange={(e) => setTm3Zone(e.target.value)}
                            placeholder="48.2"
                            className="w-full high-glare-input rounded-xl px-2.5 py-2.5 text-sm font-mono text-center"
                          />
                        </div>
                      </div>
                    </div>
                  )}"""

new_tm3 = """                  {/* TM-3 */}
                  {activeTab === 'TM3' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Easting (X)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">m</span>
                          </label>
                          <input
                            type="text"
                            value={tm3X}
                            onChange={(e) => setTm3X(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 202000"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Northing (Y)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">m</span>
                          </label>
                          <input
                            type="text"
                            value={tm3Y}
                            onChange={(e) => setTm3Y(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 1517000"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Zona TM-3°</span>
                          </label>
                          <input
                            type="text"
                            value={tm3Zone}
                            onChange={(e) => setTm3Zone(e.target.value)}
                            placeholder="Contoh: 48.2"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                      </div>
                    </div>
                  )}"""

content = content.replace(old_tm3, new_tm3)

with open('src/App.tsx', 'w') as f:
    f.write(content)

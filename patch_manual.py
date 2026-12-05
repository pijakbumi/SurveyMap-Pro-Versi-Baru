import re

with open('full_manual.txt', 'r') as f:
    target = f.read()

# Let's extract exactly the target block from full_manual.txt
# It starts around: <span className="text-[10px] font-black text-[#1B3F79] uppercase tracking-wider block border-b border-slate-100 pb-1">
# And ends at the end of the `luasCoordSystem === 'TM3'` block.
start_idx = target.find("{luasCoordSystem === 'DD'")
end_idx = target.find("</div>", target.find("{luasCoordSystem === 'TM3'")) + 6 # find end of TM3 block
end_idx = target.find(")}", end_idx) + 2

target_block = target[start_idx:end_idx]

replacement = """{luasCoordSystem === 'DD' && (
                          <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Lintang (Y)</span>
                              </label>
                              <input
                                type="text"
                                value={manualLat}
                                onChange={(e) => setManualLat(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: -7.885494"
                                className="w-full sm:w-40 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Bujur (X)</span>
                              </label>
                              <input
                                type="text"
                                value={manualLon}
                                onChange={(e) => setManualLon(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: 110.332192"
                                className="w-full sm:w-40 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                          </div>
                        )}
                        {luasCoordSystem === 'DMS' && (
                          <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                            <div className="flex flex-col xl:flex-row xl:items-center justify-between py-2 gap-2">
                              <div className="flex items-center justify-between xl:justify-start gap-3">
                                <span className="text-[10px] font-bold text-slate-700">Lintang (Y)</span>
                                <div className="flex bg-slate-100 rounded p-0.5 border border-slate-200 text-[9px]">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LU')}
                                    className={`px-1.5 py-0.5 rounded font-black transition-all cursor-pointer ${manualDmsLatDir === 'LU' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    LU
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LS')}
                                    className={`px-1.5 py-0.5 rounded font-black transition-all cursor-pointer ${manualDmsLatDir === 'LS' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    LS
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-12">
                                  <input
                                    type="number"
                                    value={manualDmsLatDeg}
                                    onChange={(e) => setManualDmsLatDeg(e.target.value)}
                                    placeholder="00"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">°</span>
                                </div>
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-12">
                                  <input
                                    type="number"
                                    value={manualDmsLatMin}
                                    onChange={(e) => setManualDmsLatMin(e.target.value)}
                                    placeholder="00"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">'</span>
                                </div>
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-14">
                                  <input
                                    type="number"
                                    step="any"
                                    value={manualDmsLatSec}
                                    onChange={(e) => setManualDmsLatSec(e.target.value)}
                                    placeholder="00.0"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">"</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col xl:flex-row xl:items-center justify-between py-2 gap-2">
                              <div className="flex items-center justify-between xl:justify-start gap-3">
                                <span className="text-[10px] font-bold text-slate-700">Bujur (X)</span>
                                <div className="flex bg-slate-100 rounded p-0.5 border border-slate-200 text-[9px]">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BT')}
                                    className={`px-1.5 py-0.5 rounded font-black transition-all cursor-pointer ${manualDmsLonDir === 'BT' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    BT
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BB')}
                                    className={`px-1.5 py-0.5 rounded font-black transition-all cursor-pointer ${manualDmsLonDir === 'BB' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    BB
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-12">
                                  <input
                                    type="number"
                                    value={manualDmsLonDeg}
                                    onChange={(e) => setManualDmsLonDeg(e.target.value)}
                                    placeholder="000"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">°</span>
                                </div>
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-12">
                                  <input
                                    type="number"
                                    value={manualDmsLonMin}
                                    onChange={(e) => setManualDmsLonMin(e.target.value)}
                                    placeholder="00"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">'</span>
                                </div>
                                <div className="flex items-center gap-1 border-b border-slate-300 pb-0.5 w-14">
                                  <input
                                    type="number"
                                    step="any"
                                    value={manualDmsLonSec}
                                    onChange={(e) => setManualDmsLonSec(e.target.value)}
                                    placeholder="00.0"
                                    className="w-full text-center text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                                  />
                                  <span className="text-[10px] font-bold text-slate-400">"</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        {luasCoordSystem === 'UTM' && (
                          <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Easting (X)</span>
                              </label>
                              <input
                                type="text"
                                value={manualUtmX}
                                onChange={(e) => setManualUtmX(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: 426315"
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Northing (Y)</span>
                              </label>
                              <input
                                type="text"
                                value={manualUtmY}
                                onChange={(e) => setManualUtmY(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: 9128540"
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700">Zona</label>
                              <input
                                type="number"
                                min="1"
                                max="60"
                                value={manualUtmZone}
                                onChange={(e) => setManualUtmZone(parseInt(e.target.value) || 48)}
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700">Hemisfer</label>
                              <select
                                value={manualUtmHemi}
                                onChange={(e) => setManualUtmHemi(e.target.value as 'N' | 'S')}
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent"
                              >
                                <option value="N">Utara</option>
                                <option value="S">Selatan</option>
                              </select>
                            </div>
                          </div>
                        )}
                        {luasCoordSystem === 'TM3' && (
                          <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Easting (X)</span>
                              </label>
                              <input
                                type="text"
                                value={manualTm3X}
                                onChange={(e) => setManualTm3X(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: 202000"
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Northing (Y)</span>
                              </label>
                              <input
                                type="text"
                                value={manualTm3Y}
                                onChange={(e) => setManualTm3Y(e.target.value.replace(',', '.'))}
                                placeholder="Contoh: 1517000"
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
                              <label className="text-[10px] font-bold text-slate-700 flex items-center gap-2">
                                <span>Zona</span>
                              </label>
                              <input
                                type="text"
                                value={manualTm3Zone}
                                onChange={(e) => setManualTm3Zone(e.target.value)}
                                placeholder="Contoh: 48.2"
                                className="w-full sm:w-32 text-left sm:text-right text-xs font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                            </div>
                          </div>
                        )}"""

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(target_block, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

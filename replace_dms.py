import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                  {/* DMS (Derajat Menit Detik) */}
                  {activeTab === 'DMS' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-3 animate-fade-in">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-700">Lintang</span>
                            <div className="flex bg-slate-200/75 rounded-xl p-1 border border-slate-300 text-[10px] shadow-inner">
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('N')}
                                className={`px-2 py-1 rounded-lg font-black transition-all cursor-pointer ${dmsLatDir === 'N' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                              >
                                LU
                              </button>
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('S')}
                                className={`px-2 py-1 rounded-lg font-black transition-all cursor-pointer ${dmsLatDir === 'S' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                              >
                                LS
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Derajat</label>
                              <input
                                type="number"
                                value={dmsLatD}
                                onChange={(e) => setDmsLatD(e.target.value)}
                                placeholder="0-90"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Menit</label>
                              <input
                                type="number"
                                value={dmsLatM}
                                onChange={(e) => setDmsLatM(e.target.value)}
                                placeholder="0-59"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Detik</label>
                              <input
                                type="number"
                                step="any"
                                value={dmsLatS}
                                onChange={(e) => setDmsLatS(e.target.value)}
                                placeholder="0-59.9"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-3 animate-fade-in">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-700">Bujur</span>
                            <div className="flex bg-slate-200/75 rounded-xl p-1 border border-slate-300 text-[10px] shadow-inner">
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('E')}
                                className={`px-2 py-1 rounded-lg font-black transition-all cursor-pointer ${dmsLonDir === 'E' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                              >
                                BT
                              </button>
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('W')}
                                className={`px-2 py-1 rounded-lg font-black transition-all cursor-pointer ${dmsLonDir === 'W' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                              >
                                BB
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Derajat</label>
                              <input
                                type="number"
                                value={dmsLonD}
                                onChange={(e) => setDmsLonD(e.target.value)}
                                placeholder="0-180"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Menit</label>
                              <input
                                type="number"
                                value={dmsLonM}
                                onChange={(e) => setDmsLonM(e.target.value)}
                                placeholder="0-59"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold block mb-1">Detik</label>
                              <input
                                type="number"
                                step="any"
                                value={dmsLonS}
                                onChange={(e) => setDmsLonS(e.target.value)}
                                placeholder="0-59.9"
                                className="w-full bg-white border border-slate-300 rounded-xl px-2 py-2 text-slate-900 font-mono font-bold text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <strong className="text-[#1B3F79]">Deteksi Zona Otomatis:</strong> UTM & TM-3 akan disesuaikan otomatis berdasarkan format DMS.
                      </p>
                    </div>
                  )}"""

replacement = """                  {/* DMS (Derajat Menit Detik) */}
                  {activeTab === 'DMS' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between py-3 gap-3">
                          <div className="flex items-center justify-between xl:justify-start gap-4">
                            <span className="text-xs font-bold text-slate-700">Lintang (Y)</span>
                            <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('N')}
                                className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${dmsLatDir === 'N' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                LU
                              </button>
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('S')}
                                className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${dmsLatDir === 'S' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                LS
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-16">
                              <input
                                type="number"
                                value={dmsLatD}
                                onChange={(e) => setDmsLatD(e.target.value)}
                                placeholder="00"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">°</span>
                            </div>
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-16">
                              <input
                                type="number"
                                value={dmsLatM}
                                onChange={(e) => setDmsLatM(e.target.value)}
                                placeholder="00"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">'</span>
                            </div>
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-20">
                              <input
                                type="number"
                                step="any"
                                value={dmsLatS}
                                onChange={(e) => setDmsLatS(e.target.value)}
                                placeholder="00.0"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">"</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between py-3 gap-3">
                          <div className="flex items-center justify-between xl:justify-start gap-4">
                            <span className="text-xs font-bold text-slate-700">Bujur (X)</span>
                            <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('E')}
                                className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${dmsLonDir === 'E' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                BT
                              </button>
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('W')}
                                className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${dmsLonDir === 'W' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                BB
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-16">
                              <input
                                type="number"
                                value={dmsLonD}
                                onChange={(e) => setDmsLonD(e.target.value)}
                                placeholder="000"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">°</span>
                            </div>
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-16">
                              <input
                                type="number"
                                value={dmsLonM}
                                onChange={(e) => setDmsLonM(e.target.value)}
                                placeholder="00"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">'</span>
                            </div>
                            <div className="flex items-center gap-1 border-b border-slate-300 pb-1 w-20">
                              <input
                                type="number"
                                step="any"
                                value={dmsLonS}
                                onChange={(e) => setDmsLonS(e.target.value)}
                                placeholder="00.0"
                                className="w-full text-center text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                              />
                              <span className="text-xs font-bold text-slate-400">"</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <strong className="text-[#1B3F79]">Deteksi Zona Otomatis:</strong> UTM & TM-3 akan disesuaikan otomatis berdasarkan format DMS.
                      </p>
                    </div>
                  )}"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("DMS replaced")

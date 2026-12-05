import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Hitung Luas - Lintang (LU/LS)
target_hl_lat = """<div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LU')}
                                    className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${manualDmsLatDir === 'LU' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    LU
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LS')}
                                    className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${manualDmsLatDir === 'LS' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    LS
                                  </button>
                                </div>"""

replace_hl_lat = """<div className="flex items-center gap-1 text-[10px] font-black uppercase">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LU')}
                                    className={`cursor-pointer transition-colors ${manualDmsLatDir === 'LU' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                                  >
                                    LU
                                  </button>
                                  <span className="text-slate-300">/</span>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLatDir('LS')}
                                    className={`cursor-pointer transition-colors ${manualDmsLatDir === 'LS' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                                  >
                                    LS
                                  </button>
                                </div>"""

# 2. Hitung Luas - Bujur (BT/BB)
target_hl_lon = """<div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BT')}
                                    className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${manualDmsLonDir === 'BT' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    BT
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BB')}
                                    className={`px-2 py-1 rounded font-black transition-all cursor-pointer ${manualDmsLonDir === 'BB' ? 'bg-[#1B3F79] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                  >
                                    BB
                                  </button>
                                </div>"""

replace_hl_lon = """<div className="flex items-center gap-1 text-[10px] font-black uppercase">
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BT')}
                                    className={`cursor-pointer transition-colors ${manualDmsLonDir === 'BT' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                                  >
                                    BT
                                  </button>
                                  <span className="text-slate-300">/</span>
                                  <button
                                    type="button"
                                    onClick={() => setManualDmsLonDir('BB')}
                                    className={`cursor-pointer transition-colors ${manualDmsLonDir === 'BB' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                                  >
                                    BB
                                  </button>
                                </div>"""

# 3. Converter - Lintang (N/S)
target_conv_lat = """<div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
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
                            </div>"""

replace_conv_lat = """<div className="flex items-center gap-1 text-[10px] font-black uppercase">
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('N')}
                                className={`cursor-pointer transition-colors ${dmsLatDir === 'N' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                LU
                              </button>
                              <span className="text-slate-300">/</span>
                              <button
                                type="button"
                                onClick={() => setDmsLatDir('S')}
                                className={`cursor-pointer transition-colors ${dmsLatDir === 'S' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                LS
                              </button>
                            </div>"""

# 4. Converter - Bujur (E/W)
target_conv_lon = """<div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[10px]">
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
                            </div>"""

replace_conv_lon = """<div className="flex items-center gap-1 text-[10px] font-black uppercase">
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('E')}
                                className={`cursor-pointer transition-colors ${dmsLonDir === 'E' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                BT
                              </button>
                              <span className="text-slate-300">/</span>
                              <button
                                type="button"
                                onClick={() => setDmsLonDir('W')}
                                className={`cursor-pointer transition-colors ${dmsLonDir === 'W' ? 'text-[#1B3F79]' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                BB
                              </button>
                            </div>"""

content = content.replace(target_hl_lat, replace_hl_lat)
content = content.replace(target_hl_lon, replace_hl_lon)
content = content.replace(target_conv_lat, replace_conv_lat)
content = content.replace(target_conv_lon, replace_conv_lon)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Replaced all toggles!")

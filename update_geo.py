import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace GEO
old_geo = """                  {/* DD (Geografis Desimal Derajat) */}
                  {activeTab === 'GEO' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                            <span>Lintang (Sumbu Y)</span>
                            <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">DD</span>
                          </label>
                          <input
                            type="text"
                            value={latInput}
                            onChange={(e) => setLatInput(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: -6.1754"
                            className="w-full high-glare-input rounded-xl px-3 py-2.5 text-sm font-mono"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                            <span>Bujur (Sumbu X)</span>
                            <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">DD</span>
                          </label>
                          <input
                            type="text"
                            value={lonInput}
                            onChange={(e) => setLonInput(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 106.8272"
                            className="w-full high-glare-input rounded-xl px-3 py-2.5 text-sm font-mono"
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <strong className="text-[#1B3F79]">Deteksi Zona Otomatis:</strong> Nilai Zona UTM dan Sub-zona TM-3 akan secara otomatis terdeteksi berdasarkan koordinat geografis yang diinputkan.
                      </p>
                    </div>
                  )}"""

new_geo = """                  {/* DD (Geografis Desimal Derajat) */}
                  {activeTab === 'GEO' && (
                    <div className="space-y-4">
                      <div className="flex flex-col divide-y divide-slate-200/80 border-t border-b border-slate-200/80 mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Lintang (Sumbu Y)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">DD</span>
                          </label>
                          <input
                            type="text"
                            value={latInput}
                            onChange={(e) => setLatInput(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: -6.1754"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <span>Bujur (Sumbu X)</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">DD</span>
                          </label>
                          <input
                            type="text"
                            value={lonInput}
                            onChange={(e) => setLonInput(e.target.value.replace(',', '.'))}
                            placeholder="Contoh: 106.8272"
                            className="w-full sm:w-48 text-left sm:text-right text-sm font-mono font-black text-[#1B3F79] outline-none bg-transparent placeholder:text-slate-300 placeholder:font-normal"
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <strong className="text-[#1B3F79]">Deteksi Zona Otomatis:</strong> Nilai Zona UTM dan Sub-zona TM-3 akan secara otomatis terdeteksi berdasarkan koordinat geografis yang diinputkan.
                      </p>
                    </div>
                  )}"""

content = content.replace(old_geo, new_geo)

with open('src/App.tsx', 'w') as f:
    f.write(content)

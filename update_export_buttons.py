import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add import for shp export if not exists
if "downloadPointsAsSHP" not in content:
    import_statement = "import { downloadPointsAsSHP, downloadPolygonAsSHP } from './utils/shpExporter';\n"
    content = content.replace("import React,", import_statement + "import React,")

# Replace polygon export button
target_poly_btn = """                            {selectedPolygonId === poly.id && (
                              <button
                                type="button"
                                onClick={() => exportPolygonToPDF(poly)}
                                className="w-full mt-1 flex items-center justify-center gap-1.5 bg-[#1B3F79] hover:bg-[#2455A2] text-white py-1.5 px-3 rounded-lg text-[10px] font-extrabold transition-all shadow-sm cursor-pointer"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                Export Laporan (PDF)
                              </button>
                            )}"""

replacement_poly_btn = """                            {selectedPolygonId === poly.id && (
                              <div className="flex gap-1.5 w-full mt-1">
                                <button
                                  type="button"
                                  onClick={() => exportPolygonToPDF(poly)}
                                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#1B3F79] hover:bg-[#2455A2] text-white py-1.5 px-2 rounded-lg text-[10px] font-extrabold transition-all shadow-sm cursor-pointer"
                                >
                                  <FileDown className="w-3.5 h-3.5 shrink-0" />
                                  PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadPolygonAsSHP(poly.vertices, poly.name, { luasSqm: poly.luasSqm, luasHa: poly.luasHa })}
                                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#1B3F79] border border-slate-200 py-1.5 px-2 rounded-lg text-[10px] font-extrabold transition-all shadow-sm cursor-pointer"
                                >
                                  <FileDown className="w-3.5 h-3.5 shrink-0" />
                                  SHP
                                </button>
                              </div>
                            )}"""

content = content.replace(target_poly_btn, replacement_poly_btn)

# Add SHP button to batch results
target_batch_csv = """                    <button
                      onClick={handleDownloadCSV}
                      disabled={batchList.length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      CSV
                    </button>"""

replacement_batch_csv = """                    <button
                      onClick={handleDownloadCSV}
                      disabled={batchList.length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      CSV
                    </button>
                    <button
                      onClick={() => {
                        const validPoints = batchList.filter(b => b.isValid && b.geo?.lat !== undefined && b.geo?.lon !== undefined).map(b => ({
                          lat: b.geo!.lat,
                          lon: b.geo!.lon,
                          name: b.name
                        }));
                        if (validPoints.length > 0) downloadPointsAsSHP(validPoints, 'Konversi_Batch_SHP');
                      }}
                      disabled={batchList.filter(b => b.isValid).length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      SHP
                    </button>"""

content = content.replace(target_batch_csv, replacement_batch_csv)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Buttons updated.")

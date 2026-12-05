import re
import os

app_file = 'src/App.tsx'
with open(app_file, 'r') as f:
    app_code = f.read()

# 1. Remove imports
app_code = re.sub(r"import \{ generatePointsSHP, generatePolygonSHP \} from '\./utils/shpExporter';\n", "", app_code)

# 2. Remove states
states_to_remove = """  const [shpDownloadReady, setShpDownloadReady] = useState<{ url: string; filename: string } | null>(null);
  const [isGeneratingSHP, setIsGeneratingSHP] = useState(false);"""
app_code = app_code.replace(states_to_remove, "")

# 3. Remove functions
funcs_regex = r"  const handleDownloadSHP = async.*?setIsGeneratingSHP\(false\);\n    \}\n  \};\n"
app_code = re.sub(funcs_regex, "", app_code, flags=re.DOTALL)

# 4. Remove Modals
modals_regex = r"      \{shpDownloadReady && \([\s\S]*?Batal\n              </button>\n            </div>\n          </div>\n        </div>\n      \)\}\n\n      \{isGeneratingSHP && \(\n        <div[\s\S]*?Menyusun file SHP\.\.\.</p>\n          </div>\n        </div>\n      \)\}"
app_code = re.sub(modals_regex, "", app_code)

# 5. Restore Polygon PDF button
poly_btn_old = """                            {selectedPolygonId === poly.id && (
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
                                  onClick={() => handleDownloadPolygonSHP(poly)}
                                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#1B3F79] border border-slate-200 py-1.5 px-2 rounded-lg text-[10px] font-extrabold transition-all shadow-sm cursor-pointer"
                                >
                                  <FileDown className="w-3.5 h-3.5 shrink-0" />
                                  SHP
                                </button>
                              </div>
                            )}"""

poly_btn_new = """                            {selectedPolygonId === poly.id && (
                              <button
                                type="button"
                                onClick={() => exportPolygonToPDF(poly)}
                                className="w-full mt-1 flex items-center justify-center gap-1.5 bg-[#1B3F79] hover:bg-[#2455A2] text-white py-1.5 px-3 rounded-lg text-[10px] font-extrabold transition-all shadow-sm cursor-pointer"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                Export Laporan (PDF)
                              </button>
                            )}"""
app_code = app_code.replace(poly_btn_old, poly_btn_new)

# 6. Remove SHP buttons in Batch Export
batch_btns_regex = r"                    <button\n                      onClick=\{\(\) => handleDownloadSHP\('DD'\)\}[\s\S]*?SHP \(TM3\)\n                    </button>"
app_code = re.sub(batch_btns_regex, "", app_code)

with open(app_file, 'w') as f:
    f.write(app_code)

# Clean vite config
vite_file = 'vite.config.ts'
with open(vite_file, 'r') as f:
    vite_code = f.read()

vite_code = vite_code.replace("import { nodePolyfills } from 'vite-plugin-node-polyfills';\n", "")
vite_code = vite_code.replace("nodePolyfills(),", "")
vite_code = vite_code.replace("nodePolyfills()", "")
vite_code = vite_code.replace("plugins: [react(), tailwindcss(), ],", "plugins: [react(), tailwindcss()],")

with open(vite_file, 'w') as f:
    f.write(vite_code)

print("Cleanup script executed successfully.")

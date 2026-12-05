import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Fix handleDownloadTemplateLuas
luas_target = """  const handleDownloadTemplateLuas = (format: 'csv' | 'txt' = 'csv') => {
    let fileContent = "";
    let mimeType = format === 'csv' ? 'text/csv' : 'text/plain';
    
    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Lintang,Bujur,Nama Titik\\n-7.885494, 110.332192, Titik 1\\n-7.889000, 110.335000, Titik 2\\n-7.890000, 110.330000, Titik 3";
      } else {
        fileContent = "-7.885494, 110.332192, Titik 1\\n-7.889000, 110.335000, Titik 2\\n-7.890000, 110.330000, Titik 3";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "X,Y,Zone,Hemisphere,Nama Titik\\n426365.12, 9128345.82, 49, S, Titik 1\\n426365.12, 9128145.82, 49, S, Titik 2\\n426165.12, 9128245.82, 49, S, Titik 3";
      } else {
        fileContent = "426365.12, 9128345.82, 49, S, Titik 1\\n426365.12, 9128145.82, 49, S, Titik 2\\n426165.12, 9128245.82, 49, S, Titik 3";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "X,Y,Zone,Nama Titik\\n241285.50, 1428510.40, 49.1, Titik 1\\n241285.50, 1428310.40, 49.1, Titik 2\\n241085.50, 1428410.40, 49.1, Titik 3";
      } else {
        fileContent = "241285.50, 1428510.40, 49.1, Titik 1\\n241285.50, 1428310.40, 49.1, Titik 2\\n241085.50, 1428410.40, 49.1, Titik 3";
      }
    }
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_import_${luasCoordSystem}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };"""

luas_replacement = """  const handleDownloadTemplateLuas = (format: 'csv' | 'txt' = 'csv') => {
    let fileContent = "";
    let mimeType = format === 'csv' ? 'text/csv' : 'text/plain';
    
    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\\nTitik_1,-7.885494,110.332192\\nTitik_2,-7.889000,110.335000\\nTitik_3,-7.890000,110.330000";
      } else {
        fileContent = "Titik_1,-7.885494,110.332192\\nTitik_2,-7.889000,110.335000\\nTitik_3,-7.890000,110.330000";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\\nTitik_1,426365.12,9128345.82,49,S\\nTitik_2,426365.12,9128145.82,49,S\\nTitik_3,426165.12,9128245.82,49,S";
      } else {
        fileContent = "Titik_1,426365.12,9128345.82,49,S\\nTitik_2,426365.12,9128145.82,49,S\\nTitik_3,426165.12,9128245.82,49,S";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\\nTitik_1,241285.50,1428510.40,49.1\\nTitik_2,241285.50,1428310.40,49.1\\nTitik_3,241085.50,1428410.40,49.1";
      } else {
        fileContent = "Titik_1,241285.50,1428510.40,49.1\\nTitik_2,241285.50,1428310.40,49.1\\nTitik_3,241085.50,1428410.40,49.1";
      }
    }
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_import_${luasCoordSystem}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplateBatch = (format: 'csv' | 'txt' = 'csv') => {
    let fileContent = "";
    let mimeType = format === 'csv' ? 'text/csv' : 'text/plain';
    
    if (batchSourceType === 'GEO') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\\nTitik_1,-6.1754,106.8272\\nTitik_2,-6.1931,106.8218";
      } else {
        fileContent = "Titik_1,-6.1754,106.8272\\nTitik_2,-6.1931,106.8218";
      }
    } else if (batchSourceType === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\\nTitik_1,702051.4,9317052.2,48,S\\nTitik_2,702111.2,9317112.5,48,S";
      } else {
        fileContent = "Titik_1,702051.4,9317052.2,48,S\\nTitik_2,702111.2,9317112.5,48,S";
      }
    } else if (batchSourceType === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\\nTitik_1,202051.4,1517052.2,48.2\\nTitik_2,202111.2,1517112.5,48.2";
      } else {
        fileContent = "Titik_1,202051.4,1517052.2,48.2\\nTitik_2,202111.2,1517112.5,48.2";
      }
    }
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_batch_${batchSourceType}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };"""

content = content.replace(luas_target, luas_replacement)

# Remove "Deteksi Pemisah Otomatis" in BATCH textarea label
deteksi_target = """                      <span>Input Koordinat Manual / Tempel Teks</span>
                      <span className="text-[9px] text-[#1B3F79] font-extrabold">Deteksi Pemisah Otomatis</span>
                    </label>"""
deteksi_replace = """                      <span>Input Koordinat Manual / Tempel Teks</span>
                    </label>"""
content = content.replace(deteksi_target, deteksi_replace)

# Remove background card from format kolom in BATCH
format_target = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik],Lat,Lon</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik],Easting,Northing,Zona,Hemisfer</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik],Easting,Northing,Zona_TM3</code></li>
                      </ul>"""
format_replace = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Lat,Lon</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Easting,Northing,Zona,Hemisfer</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="font-mono font-bold text-slate-700">[Nama Titik],Easting,Northing,Zona_TM3</code></li>
                      </ul>"""
content = content.replace(format_target, format_replace)

# Now, add template download buttons below Format Kolom in BATCH
# We will find the div end of Format Kolom and add the buttons.
div_target = """                      </ul>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">"""
div_replace = """                      </ul>
                      <div className="flex items-center justify-start gap-2 pt-2 mt-2 border-t border-slate-200/50">
                        <span className="text-[9px] text-slate-500 font-bold">Unduh Template:</span>
                        <button 
                          type="button" 
                          onClick={() => handleDownloadTemplateBatch('csv')}
                          className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                        >
                          <FileDown className="w-3 h-3" /> CSV
                        </button>
                        <span className="text-[9px] text-slate-300">|</span>
                        <button 
                          type="button" 
                          onClick={() => handleDownloadTemplateBatch('txt')}
                          className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                        >
                          <FileDown className="w-3 h-3" /> TXT
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">"""
content = content.replace(div_target, div_replace)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updates applied successfully!")

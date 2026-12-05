with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Update Format Kolom UI
format_old = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Lat, Lon</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Easting, Northing, Zona, Hemisfer</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik], Easting, Northing, Zona_TM3</code></li>
                      </ul>"""
format_new = """                      <ul className="list-disc list-inside space-y-0.5 font-sans">
                        <li><strong className="text-slate-800">Geografis (DD)</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik] Lat Lon</code></li>
                        <li><strong className="text-slate-800">UTM</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik] Easting Northing Zona Hemisfer</code></li>
                        <li><strong className="text-slate-800">TM-3°</strong>: <code className="bg-slate-200/60 px-1 rounded font-mono">[Nama Titik] Easting Northing Zona_TM3</code></li>
                      </ul>"""
content = content.replace(format_old, format_new)

# 2. Update placeholders in textarea
placeholder_old = """                      placeholder={
                        batchSourceType === 'GEO'
                          ? "Monas, -6.1754, 106.8272\\nBundaran HI, -6.1931, 106.8218"
                          : batchSourceType === 'UTM'
                          ? "Titik A, 702051.4, 9317052.2, 48, S\\nTitik B, 702111.2, 9317112.5, 48, S"
                          : "Monas TM3, 202051.4, 1517052.2, 48.2"
                      }"""
placeholder_new = """                      placeholder={
                        batchSourceType === 'GEO'
                          ? "Monas -6.1754 106.8272\\nBundaran_HI -6.1931 106.8218"
                          : batchSourceType === 'UTM'
                          ? "Titik_A 702051.4 9317052.2 48 S\\nTitik_B 702111.2 9317112.5 48 S"
                          : "Monas_TM3 202051.4 1517052.2 48.2"
                      }"""
content = content.replace(placeholder_old, placeholder_new)

# 3. Update Hitung Luas Template downloads (handleDownloadTemplateLuas)
template_old = """    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\\nTitik 1, -7.885494, 110.332192\\nTitik 2, -7.889000, 110.335000\\nTitik 3, -7.890000, 110.330000";
      } else {
        fileContent = "Titik 1, -7.885494, 110.332192\\nTitik 2, -7.889000, 110.335000\\nTitik 3, -7.890000, 110.330000";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\\nTitik 1, 426500.5, 9128300.2, 49, S\\nTitik 2, 426700.0, 9128500.0, 49, S\\nTitik 3, 426600.0, 9128100.0, 49, S";
      } else {
        fileContent = "Titik 1, 426500.5, 9128300.2, 49, S\\nTitik 2, 426700.0, 9128500.0, 49, S\\nTitik 3, 426600.0, 9128100.0, 49, S";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\\nTitik 1, 152500.5, 1228300.2, 49.1\\nTitik 2, 152700.0, 1228500.0, 49.1\\nTitik 3, 152600.0, 1228100.0, 49.1";
      } else {
        fileContent = "Titik 1, 152500.5, 1228300.2, 49.1\\nTitik 2, 152700.0, 1228500.0, 49.1\\nTitik 3, 152600.0, 1228100.0, 49.1";
      }
    }"""

template_new = """    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\\nTitik_1,-7.885494,110.332192\\nTitik_2,-7.889000,110.335000\\nTitik_3,-7.890000,110.330000";
      } else {
        fileContent = "Titik_1 -7.885494 110.332192\\nTitik_2 -7.889000 110.335000\\nTitik_3 -7.890000 110.330000";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\\nTitik_1,426500.5,9128300.2,49,S\\nTitik_2,426700.0,9128500.0,49,S\\nTitik_3,426600.0,9128100.0,49,S";
      } else {
        fileContent = "Titik_1 426500.5 9128300.2 49 S\\nTitik_2 426700.0 9128500.0 49 S\\nTitik_3 426600.0 9128100.0 49 S";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\\nTitik_1,152500.5,1228300.2,49.1\\nTitik_2,152700.0,1228500.0,49.1\\nTitik_3,152600.0,1228100.0,49.1";
      } else {
        fileContent = "Titik_1 152500.5 1228300.2 49.1\\nTitik_2 152700.0 1228500.0 49.1\\nTitik_3 152600.0 1228100.0 49.1";
      }
    }"""
content = content.replace(template_old, template_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updated formatting without commas")

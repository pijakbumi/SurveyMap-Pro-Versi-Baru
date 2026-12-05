import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Add handleDownloadSHP right after handleDownloadDXF
if "const handleDownloadSHP =" not in content:
    target_dxf = """  const handleDownloadDXF = (crs: 'UTM' | 'TM3' = 'UTM') => {
    if (batchList.length === 0) return;
    
    const dxfContent = generateBatchDXF(batchList, crs);
    const blob = new Blob([dxfContent], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Konversi_Batch_DXF_${crs}.dxf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };"""

    replacement_dxf = target_dxf + """

  const handleDownloadSHP = (system: 'DD' | 'UTM' | 'TM3') => {
    const validPoints = batchList.filter(b => b.isValid && b.geo?.lat !== undefined);
    if (validPoints.length > 0) {
      downloadPointsAsSHP(validPoints, `Konversi_Batch_SHP_${system}`, system);
    }
  };"""
    content = content.replace(target_dxf, replacement_dxf)

# 2. Update the buttons in the UI
target_btn = """                    <button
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

replacement_btn = """                    <button
                      onClick={() => handleDownloadSHP('DD')}
                      disabled={batchList.filter(b => b.isValid).length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      SHP (DD)
                    </button>
                    <button
                      onClick={() => handleDownloadSHP('UTM')}
                      disabled={batchList.filter(b => b.isValid).length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      SHP (UTM)
                    </button>
                    <button
                      onClick={() => handleDownloadSHP('TM3')}
                      disabled={batchList.filter(b => b.isValid).length === 0}
                      className="flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#E9EEF2] disabled:opacity-50 text-slate-600 hover:text-[#1B3F79] text-[10px] font-extrabold px-3 py-1.5 rounded-lg cursor-pointer transition-all shrink-0 group"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B3F79] transition-colors" />
                      SHP (TM3)
                    </button>"""

content = content.replace(target_btn, replacement_btn)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("App updated.")

import re

with open('src/utils/shpExporter.ts', 'w') as f:
    f.write("""import { Buffer } from 'buffer';
import shpwrite from '@mapbox/shp-write';

// Polyfill Buffer for browser if missing
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = Buffer;
}

export const generatePointsSHP = async (
  points: any[], 
  filename: string = 'points',
  system: 'DD' | 'UTM' | 'TM3' = 'DD'
): Promise<Blob> => {
  const geojson = {
    type: 'FeatureCollection',
    features: points.map((p, i) => {
      let coords = [Number(p.geo?.lon || 0), Number(p.geo?.lat || 0)];
      if (system === 'UTM' && p.utm) {
        coords = [Number(p.utm.x), Number(p.utm.y)];
      } else if (system === 'TM3' && p.tm3) {
        coords = [Number(p.tm3.x), Number(p.tm3.y)];
      }

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: coords
        },
        properties: {
          id: i + 1,
          name: String(p.name || `Titik ${i + 1}`),
          lat: Number(p.geo?.lat),
          lon: Number(p.geo?.lon),
          utm_x: p.utm ? Number(p.utm.x) : 0,
          utm_y: p.utm ? Number(p.utm.y) : 0,
          utm_z: p.utm ? String(p.utm.zone) : '',
          utm_h: p.utm ? String(p.utm.hemi) : '',
          tm3_x: p.tm3 ? Number(p.tm3.x) : 0,
          tm3_y: p.tm3 ? Number(p.tm3.y) : 0,
          tm3_z: p.tm3 ? String(p.tm3.zone) : ''
        }
      };
    })
  };

  const options = {
    folder: filename,
    types: {
      point: filename,
      polygon: 'polygons',
      line: 'lines'
    },
    outputType: 'blob',
    compression: 'STORE'
  };

  // @ts-ignore
  const zipBlob = await shpwrite.zip(geojson, options);
  if (!zipBlob) throw new Error("File ZIP kosong atau gagal dibuat.");
  return zipBlob as Blob;
};

export const generatePolygonSHP = async (
  vertices: { lat: number; lon: number }[], 
  name: string = 'Bidang_Tanah', 
  properties: any = {}
): Promise<Blob> => {
  if (vertices.length < 3) throw new Error("Titik poligon kurang dari 3");
  
  const coords = vertices.map(v => [Number(v.lon), Number(v.lat)]);
  coords.push([Number(vertices[0].lon), Number(vertices[0].lat)]);

  // Ensure all properties are safe strings or numbers
  const safeProps: any = { name: String(name) };
  for (const key in properties) {
    if (properties[key] !== undefined && properties[key] !== null) {
      safeProps[key] = typeof properties[key] === 'number' ? Number(properties[key]) : String(properties[key]);
    }
  }

  const geojson = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [coords]
      },
      properties: safeProps
    }]
  };

  const options = {
    folder: 'shp_export',
    types: {
      point: 'points',
      polygon: 'polygon_luas',
      line: 'lines'
    },
    outputType: 'blob',
    compression: 'STORE'
  };

  // @ts-ignore
  const zipBlob = await shpwrite.zip(geojson, options);
  if (!zipBlob) throw new Error("File ZIP kosong atau gagal dibuat.");
  return zipBlob as Blob;
};
""")


with open('src/App.tsx', 'r') as f:
    app_code = f.read()

# 1. Imports
app_code = app_code.replace(
    "import { downloadPointsAsSHP, downloadPolygonAsSHP } from './utils/shpExporter';",
    "import { generatePointsSHP, generatePolygonSHP } from './utils/shpExporter';"
)

# 2. State
app_code = app_code.replace(
    "const [currentAppTab, setCurrentAppTab] = useState<'CONVERTER' | 'HITUNG_LUAS'>('CONVERTER');",
    """const [currentAppTab, setCurrentAppTab] = useState<'CONVERTER' | 'HITUNG_LUAS'>('CONVERTER');
  const [shpDownloadReady, setShpDownloadReady] = useState<{ url: string; filename: string } | null>(null);
  const [isGeneratingSHP, setIsGeneratingSHP] = useState(false);"""
)

# 3. Add functions right after handleDownloadDXF
dxf_block = """  const handleDownloadDXF = (crs: 'UTM' | 'TM3' = 'UTM') => {
    if (batchList.length === 0) return;
    
    const dxfContent = generateBatchDXF(batchList, crs);
    const blob = new Blob([dxfContent], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'hasil_konversi_batch.dxf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };"""

replacement_funcs = dxf_block + """

  const handleDownloadSHP = async (system: 'DD' | 'UTM' | 'TM3') => {
    const validPoints = batchList.filter(b => b.isValid && b.geo?.lat !== undefined);
    if (validPoints.length > 0) {
      setIsGeneratingSHP(true);
      try {
        const blob = await generatePointsSHP(validPoints, `Konversi_Batch_SHP_${system}`, system);
        const url = URL.createObjectURL(blob);
        setShpDownloadReady({ url, filename: `Konversi_Batch_SHP_${system}.zip` });
      } catch (err: any) {
        alert("Gagal membuat SHP: " + err.message);
      } finally {
        setIsGeneratingSHP(false);
      }
    }
  };

  const handleDownloadPolygonSHP = async (poly: BidangTanah) => {
    setIsGeneratingSHP(true);
    try {
      const blob = await generatePolygonSHP(poly.vertices, poly.name, { luasSqm: poly.luasSqm, luasHa: poly.luasHa });
      const url = URL.createObjectURL(blob);
      const safeName = poly.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      setShpDownloadReady({ url, filename: `shp_export_${safeName}.zip` });
    } catch (err: any) {
      alert("Gagal membuat SHP: " + err.message);
    } finally {
      setIsGeneratingSHP(false);
    }
  };"""

if "const handleDownloadSHP =" not in app_code:
    app_code = app_code.replace(dxf_block, replacement_funcs)

# 4. Modals
modal_str = """<div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {shpDownloadReady && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden animate-scale-up">
            <div className="p-6 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-800 mb-2">File SHP Siap!</h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                File SHP Anda telah berhasil dibuat. Silakan klik tombol di bawah ini untuk mengunduhnya.
              </p>
              <a
                href={shpDownloadReady.url}
                download={shpDownloadReady.filename}
                onClick={() => {
                  setTimeout(() => {
                    URL.revokeObjectURL(shpDownloadReady.url);
                    setShpDownloadReady(null);
                  }, 500);
                }}
                className="w-full bg-[#1B3F79] hover:bg-[#2455A2] text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Download className="w-5 h-5" />
                Unduh Sekarang
              </a>
              <button
                onClick={() => {
                  URL.revokeObjectURL(shpDownloadReady.url);
                  setShpDownloadReady(null);
                }}
                className="w-full mt-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {isGeneratingSHP && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl p-6 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1B3F79] rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-600">Menyusun file SHP...</p>
          </div>
        </div>
      )}"""

app_code = app_code.replace('<div className="min-h-screen bg-slate-50 flex flex-col font-sans">', modal_str)

# 5. Polygon button replace
old_btn = "onClick={() => downloadPolygonAsSHP(poly.vertices, poly.name, { luasSqm: poly.luasSqm, luasHa: poly.luasHa })}"
new_btn = "onClick={() => handleDownloadPolygonSHP(poly)}"
app_code = app_code.replace(old_btn, new_btn)

with open('src/App.tsx', 'w') as f:
    f.write(app_code)

print("Done")

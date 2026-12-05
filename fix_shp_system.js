import fs from 'fs';

const content = `import { Buffer } from 'buffer';
import shpwrite from '@mapbox/shp-write';

// Polyfill Buffer for browser if missing
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = Buffer;
}

const triggerBlobDownload = (blob: Blob, filename: string) => {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  } catch (error: any) {
    console.error("Download failed:", error);
    alert("Gagal mengunduh file ZIP: " + (error.message || error));
  }
};

const processZipOutput = (zipData: any, filename: string) => {
  let blob: Blob;
  if (typeof zipData === 'string') {
    const binaryString = window.atob(zipData);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    blob = new Blob([bytes], { type: 'application/zip' });
  } else if (zipData instanceof ArrayBuffer || zipData instanceof Uint8Array) {
    blob = new Blob([zipData], { type: 'application/zip' });
  } else if (zipData instanceof Blob) {
    blob = zipData;
  } else {
    blob = new Blob([zipData], { type: 'application/zip' });
  }
  
  triggerBlobDownload(blob, filename);
};

export const downloadPointsAsSHP = async (
  points: any[], 
  filename: string = 'points',
  system: 'DD' | 'UTM' | 'TM3' = 'DD'
) => {
  const geojson = {
    type: 'FeatureCollection',
    features: points.map((p, i) => {
      let coords = [p.geo?.lon || 0, p.geo?.lat || 0];
      if (system === 'UTM' && p.utm) {
        coords = [p.utm.x, p.utm.y];
      } else if (system === 'TM3' && p.tm3) {
        coords = [p.tm3.x, p.tm3.y];
      }

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: coords
        },
        properties: {
          id: i + 1,
          name: p.name || \`Titik \${i + 1}\`,
          lat: p.geo?.lat,
          lon: p.geo?.lon,
          utm_x: p.utm?.x,
          utm_y: p.utm?.y,
          utm_z: p.utm?.zone,
          utm_h: p.utm?.hemi,
          tm3_x: p.tm3?.x,
          tm3_y: p.tm3?.y,
          tm3_z: p.tm3?.zone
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
    }
  };

  try {
    // @ts-ignore
    const zipData = await shpwrite.zip(geojson, options);
    processZipOutput(zipData, filename);
  } catch (err: any) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP: " + (err.message || err));
  }
};

export const downloadPolygonAsSHP = async (vertices: { lat: number; lon: number }[], name: string = 'Bidang_Tanah', properties: any = {}) => {
  if (vertices.length < 3) return;
  
  const coords = vertices.map(v => [v.lon, v.lat]);
  coords.push([vertices[0].lon, vertices[0].lat]);

  const geojson = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [coords]
      },
      properties: {
        name: name,
        ...properties
      }
    }]
  };

  const options = {
    folder: 'shp_export',
    types: {
      point: 'points',
      polygon: 'polygon_luas',
      line: 'lines'
    }
  };

  try {
    // @ts-ignore
    const zipData = await shpwrite.zip(geojson, options);
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    processZipOutput(zipData, \`shp_export_\${safeName}\`);
  } catch (err: any) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP: " + (err.message || err));
  }
};
`;

fs.writeFileSync('src/utils/shpExporter.ts', content);

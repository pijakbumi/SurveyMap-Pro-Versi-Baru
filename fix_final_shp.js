import fs from 'fs';

const content = `import { Buffer } from 'buffer';
import shpwrite from '@mapbox/shp-write';
import { saveAs } from 'file-saver';

// Polyfill Buffer for browser if missing
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = Buffer;
}

export const downloadPointsAsSHP = async (
  points: any[], 
  filename: string = 'points',
  system: 'DD' | 'UTM' | 'TM3' = 'DD'
) => {
  try {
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
            name: String(p.name || \`Titik \${i + 1}\`),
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
    
    saveAs(zipBlob as Blob, filename + '.zip');
    
  } catch (err: any) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP. Error: " + (err.message || err));
  }
};

export const downloadPolygonAsSHP = async (vertices: { lat: number; lon: number }[], name: string = 'Bidang_Tanah', properties: any = {}) => {
  try {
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
    
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    saveAs(zipBlob as Blob, \`shp_export_\${safeName}.zip\`);
    
  } catch (err: any) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP. Error: " + (err.message || err));
  }
};
`;

fs.writeFileSync('src/utils/shpExporter.ts', content);

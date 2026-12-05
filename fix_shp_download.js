import fs from 'fs';

const content = `import shpwrite from '@mapbox/shp-write';

const triggerDownload = async (base64Content: string, filename: string) => {
  try {
    const res = await fetch('data:application/zip;base64,' + base64Content);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Download failed:", error);
    alert("Gagal mengunduh file ZIP.");
  }
};

export const downloadPointsAsSHP = async (points: { lat: number; lon: number; name?: string }[], filename: string = 'points') => {
  const geojson = {
    type: 'FeatureCollection',
    features: points.map((p, i) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [p.lon, p.lat]
      },
      properties: {
        id: i + 1,
        name: p.name || \`Titik \${i + 1}\`,
        lat: p.lat,
        lon: p.lon
      }
    }))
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
    const zipContent = await shpwrite.zip(geojson, options);
    await triggerDownload(zipContent, filename);
  } catch (err) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP.");
  }
};

export const downloadPolygonAsSHP = async (vertices: { lat: number; lon: number }[], name: string = 'Bidang_Tanah', properties: any = {}) => {
  if (vertices.length < 3) return;
  
  // Close the polygon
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
    const zipContent = await shpwrite.zip(geojson, options);
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    await triggerDownload(zipContent, \`shp_export_\${safeName}\`);
  } catch (err) {
    console.error("SHP write failed:", err);
    alert("Gagal membuat file SHP.");
  }
};
`;

fs.writeFileSync('src/utils/shpExporter.ts', content);

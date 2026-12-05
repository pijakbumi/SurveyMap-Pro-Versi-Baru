import shpwrite from '@mapbox/shp-write';

const points = [{
  geo: { lat: -7, lon: 110 },
  utm: { x: 100, y: 200, zone: '49', hemi: 'S' },
  tm3: { x: 100, y: 200, zone: '49.1' }
}, {
  geo: { lat: -8, lon: 111 } // missing utm/tm3
}];

const geojson = {
    type: 'FeatureCollection',
    features: points.map((p, i) => {
      let coords = [Number(p.geo?.lon || 0), Number(p.geo?.lat || 0)];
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
    folder: 'test',
    types: {
      point: 'test',
      polygon: 'polygons',
      line: 'lines'
    },
    outputType: 'blob',
    compression: 'STORE'
  };

  try {
    const zipBlob = await shpwrite.zip(geojson, options);
    console.log("Success length:", zipBlob.size);
  } catch (err) {
    console.error("Error:", err);
  }

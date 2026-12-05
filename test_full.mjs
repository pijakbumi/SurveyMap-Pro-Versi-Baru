import shpwrite from '@mapbox/shp-write';
const points = [{
  geo: { lat: -7, lon: 110 },
  utm: { x: 100, y: 200, zone: '49', hemi: 'S' },
  tm3: { x: 100, y: 200, zone: '49.1' }
}];

const geojson = {
    type: 'FeatureCollection',
    features: points.map((p, i) => {
      let coords = [p.geo?.lon || 0, p.geo?.lat || 0];
      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: coords
        },
        properties: {
          id: i + 1,
          name: p.name || `Titik ${i + 1}`,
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
    folder: 'test',
    types: {
      point: 'test',
      polygon: 'polygons',
      line: 'lines'
    },
    outputType: 'blob'
  };

  try {
    const zipBlob = await shpwrite.zip(geojson, options);
    console.log("Success:", zipBlob);
  } catch (err) {
    console.error("Error:", err);
  }

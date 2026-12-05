import shpwrite from '@mapbox/shp-write';

const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test' }
  }]
};

try {
    const res = await shpwrite.zip(geojson, { outputType: 'blob' });
    console.log("Length:", res.length);
    console.log("Type:", typeof res);
    console.log("Constructor:", res.constructor.name);
} catch (e) {
    console.error(e);
}

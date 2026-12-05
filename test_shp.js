import shpwrite from '@mapbox/shp-write';
const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test' }
  }]
};
console.log(typeof shpwrite.zip);
const p = shpwrite.zip(geojson);
console.log(p instanceof Promise);

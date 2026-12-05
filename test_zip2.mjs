import shpwrite from '@mapbox/shp-write';
const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test' }
  }]
};
const res = await shpwrite.zip(geojson);
console.log(res.substring(0, 30));

import shpwrite from '@mapbox/shp-write';
const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test' }
  }]
};
shpwrite.zip(geojson).then(res => {
  console.log(Object.prototype.toString.call(res));
  console.log(typeof res);
  console.log(res.byteLength);
}).catch(err => console.error(err));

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
  console.log(res.substring(0, 10));
  console.log("Is Base64?", /^[A-Za-z0-9+/]+={0,2}$/.test(res.substring(0, 20)));
}).catch(err => console.error(err));

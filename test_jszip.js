import shpwrite from '@mapbox/shp-write';
const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test' }
  }]
};

async function run() {
  try {
    const res1 = await shpwrite.zip(geojson);
    console.log("Default type:", typeof res1);
    
    const res2 = await shpwrite.zip(geojson, { outputType: 'blob' });
    console.log("Blob type:", typeof res2, res2.constructor.name);
  } catch(e) {
    console.error(e);
  }
}
run();

import shpwrite from '@mapbox/shp-write';

const geojson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [0, 0] },
    properties: { name: 'Test', test_undef: undefined }
  }]
};

try {
    const res = await shpwrite.zip(geojson, { outputType: 'blob' });
    console.log("Success");
} catch (e) {
    console.error("Caught error:", e);
}

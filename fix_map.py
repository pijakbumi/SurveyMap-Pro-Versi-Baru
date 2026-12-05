import re

with open('src/components/MapComponent.tsx', 'r') as f:
    content = f.read()

# We need to find the batch markers effect and replace the fitBounds part.
# Also, we should add prevBatchCountRef at the top of the component.

# 1. Add prevBatchCountRef
if "const prevBatchCountRef = useRef<number>(0);" not in content:
    content = content.replace(
        "const polygonsLayerGroupRef = useRef<L.FeatureGroup | null>(null);",
        "const polygonsLayerGroupRef = useRef<L.FeatureGroup | null>(null);\n  const prevBatchCountRef = useRef<number>(0);"
    )

# 2. Replace the fitBounds logic
old_fit_bounds = """    if (validBatchItems.length > 0) {
      const first = validBatchItems[0];
      const bounds = L.latLngBounds([first.lat!, first.lon!], [first.lat!, first.lon!]);
      for (let i = 1; i < validBatchItems.length; i++) {
        bounds.extend([validBatchItems[i].lat!, validBatchItems[i].lon!]);
      }
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }"""

new_fit_bounds = """    const shouldFitBounds = validBatchItems.length > 0 && prevBatchCountRef.current === 0;
    prevBatchCountRef.current = validBatchItems.length;

    if (shouldFitBounds) {
      const first = validBatchItems[0];
      const bounds = L.latLngBounds([first.lat!, first.lon!], [first.lat!, first.lon!]);
      for (let i = 1; i < validBatchItems.length; i++) {
        bounds.extend([validBatchItems[i].lat!, validBatchItems[i].lon!]);
      }
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    } else if (validBatchItems.length === 0) {
      prevBatchCountRef.current = 0;
    }"""

if old_fit_bounds in content:
    content = content.replace(old_fit_bounds, new_fit_bounds)
    with open('src/components/MapComponent.tsx', 'w') as f:
        f.write(content)
    print("Map component updated!")
else:
    print("Could not find the exact fitBounds block.")


import re

with open('src/components/MapComponent.tsx', 'r') as f:
    content = f.read()

old_flyto = """      // Pan or Fly smoothly to coordinate only if NOT a map click
      if (!lastClickWasMapRef.current) {
        const currentZoom = map.getZoom();
        const targetZoom = (currentZoom && currentZoom > 12) ? currentZoom : 18;
        map.flyTo(position, targetZoom, {
          animate: true,
          duration: 1.2,
        });
      }"""

new_flyto = """      // Pan or Fly smoothly to coordinate only if NOT a map click
      if (!lastClickWasMapRef.current) {
        const currentZoom = map.getZoom();
        
        // Respect user's current zoom level. Only force zoom if they are at the absolute default (e.g. < 6)
        // to prevent them from being stuck at a nationwide view when converting a single point.
        const targetZoom = (currentZoom && currentZoom < 6) ? 16 : currentZoom;
        
        map.flyTo(position, targetZoom, {
          animate: true,
          duration: 1.0,
        });
      }"""

if old_flyto in content:
    content = content.replace(old_flyto, new_flyto)
    with open('src/components/MapComponent.tsx', 'w') as f:
        f.write(content)
    print("FlyTo logic updated!")
else:
    print("Could not find old flyto block.")

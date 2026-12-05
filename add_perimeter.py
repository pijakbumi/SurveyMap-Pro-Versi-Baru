with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """    return {
      luasSqm: area,
      luasHa: area / 10000
    };
  };"""

replacement = """    return {
      luasSqm: area,
      luasHa: area / 10000
    };
  };

  const calculatePerimeter = (coords: GeographicCoord[]): number => {
    if (coords.length < 2) return 0;
    
    const projectedCoords = coords.map(c => {
      try {
        const out = convertFromGeo(c.lat, c.lon);
        return { x: out.tm3.x, y: out.tm3.y };
      } catch {
        return { x: 0, y: 0 };
      }
    });

    let perimeter = 0;
    const n = projectedCoords.length;
    for (let i = 0; i < n; i++) {
      if (i === n - 1 && n < 3) break;
      const j = (i + 1) % n;
      const dx = projectedCoords[i].x - projectedCoords[j].x;
      const dy = projectedCoords[i].y - projectedCoords[j].y;
      perimeter += Math.sqrt(dx * dx + dy * dy);
    }
    return perimeter;
  };"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)

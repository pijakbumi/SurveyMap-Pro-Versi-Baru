import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target_geo = """        let latVal = parseFloat(parts[0]);
        let lonVal = parseFloat(parts[1]);
        let name = `Titik ${index + 1}`;
        
        if (parts.length >= 3) {
          name = parts[2];
        }

        if (isNaN(latVal) && !isNaN(parseFloat(parts[1])) && !isNaN(parseFloat(parts[2]))) {
          name = parts[0];
          latVal = parseFloat(parts[1]);
          lonVal = parseFloat(parts[2]);
        }"""
replace_geo = """        let name = `Titik ${index + 1}`;
        let latVal = parseFloat(parts[0]);
        let lonVal = parseFloat(parts[1]);
        
        if (parts.length >= 3) {
          // Assume format is: Nama, Lat, Lon
          name = parts[0];
          latVal = parseFloat(parts[1]);
          lonVal = parseFloat(parts[2]);
        }"""

target_utm = """        let xIdx = 0, yIdx = 1, zoneIdx = 2, hemiIdx = 3, nameIdx = 4;
        let hasNameFirst = isNaN(parseFloat(parts[0]));
        if (hasNameFirst && parts.length >= 5) {
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3; hemiIdx = 4;
        }"""
replace_utm = """        let xIdx = 0, yIdx = 1, zoneIdx = 2, hemiIdx = 3, nameIdx = -1;
        if (parts.length >= 5) {
          // Assume format is: Nama, Easting, Northing, Zona, Hemisfer
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3; hemiIdx = 4;
        }"""

target_tm3 = """        let xIdx = 0, yIdx = 1, zoneIdx = 2, nameIdx = 3;
        let hasNameFirst = isNaN(parseFloat(parts[0]));
        if (hasNameFirst && parts.length >= 4) {
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3;
        }"""
replace_tm3 = """        let xIdx = 0, yIdx = 1, zoneIdx = 2, nameIdx = -1;
        if (parts.length >= 4) {
          // Assume format is: Nama, Easting, Northing, Zona
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3;
        }"""

content = content.replace(target_geo, replace_geo)
content = content.replace(target_utm, replace_utm)
content = content.replace(target_tm3, replace_tm3)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updated parser logic to always expect name first if length matches!")

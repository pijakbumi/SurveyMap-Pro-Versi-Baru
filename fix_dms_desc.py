import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace 1: Manual conversion
old_dms_1 = "inputDescription: `DMS: ${latD}° ${latM}' ${latS.toFixed(2)}\" ${dmsLatDir === 'S' ? 'LS' : 'LU'}, ${lonD}° ${lonM}' ${lonS.toFixed(2)}\" ${dmsLonDir === 'W' ? 'BB' : 'BT'}`, "
new_dms_1 = "inputDescription: `${latD}° ${latM}' ${latS.toFixed(2)}\" ${dmsLatDir === 'S' ? 'LS' : 'LU'}\\n${lonD}° ${lonM}' ${lonS.toFixed(2)}\" ${dmsLonDir === 'W' ? 'BB' : 'BT'}`, "

# Let's search carefully.
old_dms_1 = r"inputDescription: `DMS: \${latD}° \${latM}' \${latS.toFixed\(2\)}\" \${dmsLatDir === 'S' \? 'LS' : 'LU'}, \${lonD}° \${lonM}' \${lonS.toFixed\(2\)}\" \${dmsLonDir === 'W' \? 'BB' : 'BT'}`,?"
new_dms_1_replace = r"inputDescription: `${latD}° ${latM}' ${latS.toFixed(2)}\" ${dmsLatDir === 'S' ? 'LS' : 'LU'}\\n${lonD}° ${lonM}' ${lonS.toFixed(2)}\" ${dmsLonDir === 'W' ? 'BB' : 'BT'}`,"

content = re.sub(old_dms_1, new_dms_1_replace, content)

# Replace 2: Map click
old_dms_2 = r"desc = `Klik Peta: \${latD}° \${latM}' \${latS.toFixed\(2\)}\" \${lat < 0 \? 'LS' : 'LU'}, \${lonD}° \${lonM}' \${lonS.toFixed\(2\)}\" \${lon < 0 \? 'BB' : 'BT'}`;?"
new_dms_2_replace = r"desc = `Klik Peta:\\n${latD}° ${latM}' ${latS.toFixed(2)}\" ${lat < 0 ? 'LS' : 'LU'}\\n${lonD}° ${lonM}' ${lonS.toFixed(2)}\" ${lon < 0 ? 'BB' : 'BT'}`;"

content = re.sub(old_dms_2, new_dms_2_replace, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("done")

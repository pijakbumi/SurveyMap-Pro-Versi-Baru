import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace 1: Manual conversion
old_1 = "inputDescription: `${latD}° ${latM}' ${latS.toFixed(2)}\\\" ${dmsLatDir === 'S' ? 'LS' : 'LU'}\\n${lonD}° ${lonM}' ${lonS.toFixed(2)}\\\" ${dmsLonDir === 'W' ? 'BB' : 'BT'}`,"
new_1 = "inputDescription: `${latD}° ${latM}' ${latS.toFixed(2)}\\\"\\u00A0${dmsLatDir === 'S' ? 'LS' : 'LU'}, ${lonD}° ${lonM}' ${lonS.toFixed(2)}\\\"\\u00A0${dmsLonDir === 'W' ? 'BB' : 'BT'}`,"

content = content.replace(old_1, new_1)

# Replace 2: Map click
old_2 = "desc = `Klik Peta:\\n${latD}° ${latM}' ${latS.toFixed(2)}\\\" ${lat < 0 ? 'LS' : 'LU'}\\n${lonD}° ${lonM}' ${lonS.toFixed(2)}\\\" ${lon < 0 ? 'BB' : 'BT'}`;"
new_2 = "desc = `Klik Peta: ${latD}° ${latM}' ${latS.toFixed(2)}\\\"\\u00A0${lat < 0 ? 'LS' : 'LU'}, ${lonD}° ${lonM}' ${lonS.toFixed(2)}\\\"\\u00A0${lon < 0 ? 'BB' : 'BT'}`;"

content = content.replace(old_2, new_2)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("done")

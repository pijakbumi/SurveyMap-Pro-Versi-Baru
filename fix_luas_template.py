import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Fix template downloads for Hitung Luas
template_old = """    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Lintang,Bujur,Nama Titik\\n-7.885494, 110.332192, Titik 1\\n-7.889000, 110.335000, Titik 2\\n-7.890000, 110.330000, Titik 3";
      } else {
        fileContent = "-7.885494, 110.332192, Titik 1\\n-7.889000, 110.335000, Titik 2\\n-7.890000, 110.330000, Titik 3";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Easting,Northing,Zona,Hemisfer,Nama Titik\\n426500.5, 9128300.2, 49, S, Titik 1\\n426700.0, 9128500.0, 49, S, Titik 2\\n426600.0, 9128100.0, 49, S, Titik 3";
      } else {
        fileContent = "426500.5, 9128300.2, 49, S, Titik 1\\n426700.0, 9128500.0, 49, S, Titik 2\\n426600.0, 9128100.0, 49, S, Titik 3";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Easting,Northing,Zona_TM3,Nama Titik\\n152500.5, 1228300.2, 49.1, Titik 1\\n152700.0, 1228500.0, 49.1, Titik 2\\n152600.0, 1228100.0, 49.1, Titik 3";
      } else {
        fileContent = "152500.5, 1228300.2, 49.1, Titik 1\\n152700.0, 1228500.0, 49.1, Titik 2\\n152600.0, 1228100.0, 49.1, Titik 3";
      }
    }"""

template_new = """    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\\nTitik 1, -7.885494, 110.332192\\nTitik 2, -7.889000, 110.335000\\nTitik 3, -7.890000, 110.330000";
      } else {
        fileContent = "Titik 1, -7.885494, 110.332192\\nTitik 2, -7.889000, 110.335000\\nTitik 3, -7.890000, 110.330000";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\\nTitik 1, 426500.5, 9128300.2, 49, S\\nTitik 2, 426700.0, 9128500.0, 49, S\\nTitik 3, 426600.0, 9128100.0, 49, S";
      } else {
        fileContent = "Titik 1, 426500.5, 9128300.2, 49, S\\nTitik 2, 426700.0, 9128500.0, 49, S\\nTitik 3, 426600.0, 9128100.0, 49, S";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\\nTitik 1, 152500.5, 1228300.2, 49.1\\nTitik 2, 152700.0, 1228500.0, 49.1\\nTitik 3, 152600.0, 1228100.0, 49.1";
      } else {
        fileContent = "Titik 1, 152500.5, 1228300.2, 49.1\\nTitik 2, 152700.0, 1228500.0, 49.1\\nTitik 3, 152600.0, 1228100.0, 49.1";
      }
    }"""
    
content = content.replace(template_old, template_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updated luas template downloads!")

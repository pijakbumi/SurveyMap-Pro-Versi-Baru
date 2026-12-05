import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Extract and remove the card from SidebarNav
card_start = content.find("              {/* Daftar Titik Batas Sidebar Card */}")
if card_start == -1:
    print("Could not find start of card")
    exit(1)

# Find the end of the card which is before "          </div>\n        )}\n      </SidebarNav>"
card_end = content.find("          </div>\n        )}\n      </SidebarNav>")
if card_end == -1:
    print("Could not find end of card")
    exit(1)

card_content = content[card_start:card_end]
# Let's adjust the card content layout to fit the new place
# The original card has: <div className="bg-white border border-[#D1DCE3] p-3.5 rounded-2xl shadow-xl animate-fade-in w-full mt-4">
# But now it will be a full column.
# Let's wrap it in a column:
new_card_content = card_content.replace(
    '              {/* Daftar Titik Batas Sidebar Card */}\n',
    ''
).replace(
    '              {currentAppTab === \'HITUNG_LUAS\'',
    '            {currentAppTab === \'HITUNG_LUAS\''
).replace(
    '<div className="bg-white border border-[#D1DCE3] p-3.5 rounded-2xl shadow-xl animate-fade-in w-full mt-4">',
    '<div className="xl:col-span-4 flex flex-col xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">\n              <div className="bg-white border border-[#D1DCE3] p-5 rounded-2xl shadow-xl animate-fade-in w-full flex flex-col h-full">'
).replace(
    '<div className="max-h-[120px] overflow-y-auto pr-1 my-2 space-y-1 custom-scrollbar">',
    '<div className="flex-1 overflow-y-auto pr-1 my-3 space-y-2 custom-scrollbar min-h-[200px]">'
).replace(
    '                </div>\n              )}',
    '                </div>\n              </div>\n            )}'
).replace(
    '                        <h4 className="text-xs font-black text-[#1B3F79] mb-1">Daftar Titik Batas ({coords.length} Titik)</h4>',
    '                        <h4 className="text-sm font-black text-[#1B3F79] mb-2 uppercase tracking-wide border-b border-slate-100 pb-3">Daftar Titik Batas ({coords.length} Titik)</h4>'
).replace(
    'text-[10px]',
    'text-xs'
)

# Replace max-h-[120px] is already done above. Let's make sure.

# Now remove from original location
content = content[:card_start] + content[card_end:]

# Now we need to insert the `new_card_content` before the MapComponent
# Search for:
map_target = """            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""

map_replacement = """            {/* Daftar Titik Batas untuk Hitung Luas */}
""" + new_card_content + """
            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${(currentAppTab === 'CONVERTER' || (currentAppTab === 'HITUNG_LUAS' && (isDrafting ? draftVertices.length > 0 : selectedPolygonId !== null))) ? 'xl:col-span-8' : 'xl:col-span-12'}`}>"""

if map_target in content:
    content = content.replace(map_target, map_replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Successfully moved card!")
else:
    print("Could not find map target")

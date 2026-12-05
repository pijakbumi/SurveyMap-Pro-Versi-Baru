import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    '<div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-0 pb-2">',
    '<div className="flex-1 grid grid-cols-1 xl:grid-cols-10 gap-5 min-h-0 pb-2">'
)

# Converter left
content = content.replace(
    'className={`${(activeTab === \'BATCH\' && isBatchMapHidden) ? \'xl:col-span-12\' : \'xl:col-span-4\'} flex flex-col space-y-4 xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6`}',
    'className={`${(activeTab === \'BATCH\' && isBatchMapHidden) ? \'xl:col-span-10\' : \'xl:col-span-3\'} flex flex-col space-y-4 xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6`}'
)

# Hitung Luas left
content = content.replace(
    '<div className="xl:col-span-3 flex flex-col h-full xl:pr-1 pb-6 min-h-0 xl:overflow-y-auto custom-scrollbar">',
    '<div className="xl:col-span-3 flex flex-col h-full xl:pr-1 pb-6 min-h-0 xl:overflow-y-auto custom-scrollbar">'
)

# Map panel
content = content.replace(
    'className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === \'HITUNG_LUAS\' ? \'xl:col-span-9\' : currentAppTab === \'CONVERTER\' ? \'xl:col-span-8\' : \'xl:col-span-12\'}`}',
    'className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === \'HITUNG_LUAS\' ? \'xl:col-span-7\' : currentAppTab === \'CONVERTER\' ? \'xl:col-span-7\' : \'xl:col-span-10\'}`}'
)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Updated grid to 10 cols!")


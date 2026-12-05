import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target1 = '<div className="xl:col-span-4 flex flex-col h-full xl:pr-2 pb-6 min-h-0 xl:overflow-y-auto custom-scrollbar">'
replacement1 = '<div className="xl:col-span-3 flex flex-col h-full xl:pr-1 pb-6 min-h-0 xl:overflow-y-auto custom-scrollbar">'

target2 = "className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'HITUNG_LUAS' ? 'xl:col-span-8' : currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}"
replacement2 = "className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'HITUNG_LUAS' ? 'xl:col-span-9' : currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}"

if target1 in content and target2 in content:
    content = content.replace(target1, replacement1)
    content = content.replace(target2, replacement2)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Updated grid to 3 and 9.")
else:
    print("Not found.")


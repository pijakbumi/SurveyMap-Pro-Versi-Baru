import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Update the sidebar wrapper to allow scrolling if the screen is too small
target1 = '<div className="xl:col-span-4 flex flex-col h-full xl:pr-2 pb-6 min-h-0">'
replacement1 = '<div className="xl:col-span-4 flex flex-col h-full xl:pr-2 pb-6 min-h-0 xl:overflow-y-auto custom-scrollbar">'
content = content.replace(target1, replacement1)

# 2. Update the empty state to have the exact same fixed height
target2 = '<div className="flex-1 flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-slate-200 rounded-xl space-y-2 mt-2">'
replacement2 = '<div className="h-[540px] flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-slate-200 rounded-xl space-y-2 mt-2 shrink-0">'
content = content.replace(target2, replacement2)

# 3. Update the list container to have the exact same fixed height (540px fits ~16-17 items)
target3 = '<div className="max-h-[480px] overflow-y-auto pr-2 my-3 custom-scrollbar">'
replacement3 = '<div className="h-[540px] overflow-y-auto pr-2 my-3 custom-scrollbar shrink-0">'
content = content.replace(target3, replacement3)

# 4. Make the footer ALWAYS render so it doesn't pop in
# Current footer logic:
old_footer = """                            {coords.length >= 3 && (() => {
                              const area = calculateArea(coords);
                              const perimeter = calculatePerimeter(coords);
                              return (
                                <div className="space-y-2 mt-3 border-t border-slate-200 pt-3 shrink-0">
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{Math.floor(area.luasSqm).toLocaleString('id-ID')} m²</span>
                                  </div>
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Keliling</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2})} m</span>
                                  </div>
                                </div>
                              );
                            })()}"""

new_footer = """                            {(() => {
                              const area = coords.length >= 3 ? calculateArea(coords) : { luasSqm: 0 };
                              const perimeter = coords.length >= 2 ? calculatePerimeter(coords) : 0;
                              return (
                                <div className="space-y-2 mt-3 border-t border-slate-200 pt-3 shrink-0 mt-auto">
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{coords.length >= 3 ? Math.floor(area.luasSqm).toLocaleString('id-ID') : '-'} m²</span>
                                  </div>
                                  <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                                    <span className="text-xs text-slate-500 font-bold">Keliling</span>
                                    <span className="text-sm font-black text-slate-800 font-mono">{coords.length >= 2 ? perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2}) : '-'} m</span>
                                  </div>
                                </div>
                              );
                            })()}"""

if old_footer in content:
    content = content.replace(old_footer, new_footer)
else:
    print("Could not find old footer.")

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Applied strict 540px height and always-on footer.")

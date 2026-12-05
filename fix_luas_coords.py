with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                            } else if (luasCoordSystem === 'UTM') {
                              displayText = `X:${itemResults.utm.x.toFixed(2)} Y:${itemResults.utm.y.toFixed(2)} (${itemResults.utm.zone}${itemResults.utm.hemi})`;
                            } else if (luasCoordSystem === 'TM3') {
                              displayText = `X:${itemResults.tm3.x.toFixed(2)} Y:${itemResults.tm3.y.toFixed(2)} (${itemResults.tm3.zone})`;
                            }
                            
                            return (
                              <div key={idx} className="flex items-center gap-2 text-xs font-mono border-b border-slate-50 pb-1.5 last:border-0 last:pb-0">
                                <span className="font-bold text-[#1B3F79] w-8 shrink-0">Pt {idx + 1}</span>
                                <span className="text-slate-800 break-all">{displayText}</span>
                              </div>
                            );"""

replacement = """                            } else if (luasCoordSystem === 'UTM') {
                              displayText = `X:${itemResults.utm.x.toFixed(4)} Y:${itemResults.utm.y.toFixed(4)} (${itemResults.utm.zone}${itemResults.utm.hemi})`;
                            } else if (luasCoordSystem === 'TM3') {
                              displayText = `X:${itemResults.tm3.x.toFixed(4)} Y:${itemResults.tm3.y.toFixed(4)} (${itemResults.tm3.zone})`;
                            }
                            
                            return (
                              <div key={idx} className="flex flex-row items-start gap-2 text-xs font-mono border-b border-slate-100 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0">
                                <span className="font-bold text-[#1B3F79] shrink-0 whitespace-nowrap min-w-[3rem]">Pt {idx + 1}</span>
                                <span className="text-slate-800 break-all">{displayText}</span>
                              </div>
                            );"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced!")
else:
    print("Not found!")

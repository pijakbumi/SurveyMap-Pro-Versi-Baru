import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                            return (
                              <div key={idx} className="flex flex-row items-start gap-2 text-xs font-mono border-b border-slate-100 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0">
                                <span className="font-bold text-[#1B3F79] shrink-0 whitespace-nowrap min-w-[3rem]">Pt {idx + 1}</span>
                                <span className="text-slate-800 break-all">{displayText}</span>
                              </div>
                            );"""

replacement = """                            return (
                              <div key={idx} className="flex flex-row items-center gap-1.5 text-[11px] 2xl:text-xs font-mono border-b border-slate-100 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0 tracking-tighter">
                                <span className="font-bold text-[#1B3F79] shrink-0 whitespace-nowrap w-9">Pt {idx + 1}</span>
                                <span className="text-slate-800 break-words">{displayText}</span>
                              </div>
                            );"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced item!")
else:
    print("Not found!")


with open('src/App.tsx', 'r') as f:
    content = f.read()

target1 = '<div className="xl:col-span-4 flex flex-col space-y-4 xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">'
replacement1 = '<div className="xl:col-span-4 flex flex-col h-full xl:pr-2 pb-6 min-h-0">'

target2 = '<div className="w-full flex flex-col animate-fade-in px-1">'
replacement2 = '<div className="w-full flex flex-col h-full animate-fade-in px-1 min-h-0">'

target3 = '<div className="flex-1 pr-1 my-3 space-y-2">'
replacement3 = '<div className="flex-1 overflow-y-auto pr-2 my-3 space-y-2 custom-scrollbar min-h-0">'

target4 = '<div className="space-y-2 mt-3 border-t border-slate-200 pt-3">'
replacement4 = '<div className="space-y-2 mt-3 border-t border-slate-200 pt-3 shrink-0">'

if target1 in content and target2 in content and target3 in content and target4 in content:
    content = content.replace(target1, replacement1)
    content = content.replace(target2, replacement2)
    content = content.replace(target3, replacement3)
    content = content.replace(target4, replacement4)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced!")
else:
    print("Not found! Let's check:")
    print("target1", target1 in content)
    print("target2", target2 in content)
    print("target3", target3 in content)
    print("target4", target4 in content)

with open('src/App.tsx', 'r') as f:
    content = f.read()

target1 = '<div className="xl:col-span-4 flex flex-col xl:overflow-y-auto custom-scrollbar xl:pr-2 pb-6">'
replacement1 = '<div className="xl:col-span-4 flex flex-col min-h-[300px] xl:min-h-0 xl:pr-2 pb-6">'

target2 = '<div className="w-full flex flex-col h-full animate-fade-in px-1">'
replacement2 = '<div className="w-full flex flex-col h-full animate-fade-in px-1 min-h-0">'

if target1 in content and target2 in content:
    content = content.replace(target1, replacement1)
    content = content.replace(target2, replacement2)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced!")
else:
    print("Not found!")

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = '<div className="flex-1 overflow-y-auto pr-2 my-3 space-y-2 custom-scrollbar min-h-0">'
replacement = '<div className="max-h-[480px] overflow-y-auto pr-2 my-3 custom-scrollbar">'

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced list container.")
else:
    print("Not found!")

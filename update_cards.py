import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace parent flex container
content = content.replace(
    '<div className="flex flex-col gap-3">',
    '<div className="flex flex-col divide-y divide-slate-200/80">'
)

# Replace the cards
pattern1 = r'<div className="bg-\[#F8FAFC\] border border-slate-200/80 rounded-2xl p-4\.5 space-y-3\.5 shadow-sm relative overflow-hidden group transition-all">\s*<div className="absolute top-0 right-0 w-32 h-32 bg-\[#1B3F79\]/10 rounded-full blur-2xl pointer-events-none" />'

replacement = '<div className="pt-5 pb-1 first:pt-0 space-y-3.5 relative group transition-all">'

content = re.sub(pattern1, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)

import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    '<div className="pt-5 pb-1 first:pt-0 space-y-3.5 relative group transition-all">',
    '<div className="py-5 first:pt-0 last:pb-0 space-y-3.5 relative group transition-all">'
)

with open('src/App.tsx', 'w') as f:
    f.write(content)

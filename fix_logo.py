import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    target = """<div className="p-2 bg-white/10 rounded-xl text-white shadow-inner border border-white/10">
                <Compass className="w-5 h-5 animate-spin-slow text-[#E9EEF2]" />
              </div>"""
    replacement = """<Compass className="w-6 h-6 animate-spin-slow text-white" />"""
    
    # Try different indentations just in case
    target_header = """<div className="p-2 bg-white/10 rounded-xl text-white shadow-inner border border-white/10">
          <Compass className="w-5 h-5 animate-spin-slow text-[#E9EEF2]" />
        </div>"""
    replace_header = """<Compass className="w-6 h-6 animate-spin-slow text-white" />"""

    content = content.replace(target, replacement)
    content = content.replace(target_header, replace_header)

    with open(filepath, 'w') as f:
        f.write(content)

process_file('src/components/HeaderPro.tsx')
process_file('src/components/SidebarNav.tsx')

print("Updated logo cards!")

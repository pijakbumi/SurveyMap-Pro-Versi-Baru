with open('debug.tsx', 'r') as f:
    debug_content = f.read()

# The first line of debug.tsx is `<truncated 21 bytes>\n00 hover:text...`
# We need to find `00 hover:text` in src/App.tsx and replace from there.
debug_content = debug_content.split('\n', 1)[1] # skip the truncated line

with open('src/App.tsx', 'r') as f:
    app_content = f.read()

import re
# find the exact string where it started in App.tsx
start_idx = app_content.find("00 hover:text-[#1B3F79] p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer\"")
if start_idx != -1:
    end_target = "      {/* 3. ARCHIVE APP TAB */}"
    end_idx = app_content.find(end_target)
    if end_idx != -1:
        new_app_content = app_content[:start_idx] + debug_content
        
        # Now append the rest of App.tsx from ARCHIVE APP TAB onwards
        # But debug_content actually ENDS with `{/* 3. ARCHIVE APP TAB */}` already, or near it.
        # Let's just do a clean replace using the known boundary.
        with open('src/App.tsx', 'w') as f:
            f.write(app_content[:start_idx] + debug_content + app_content[end_idx + len(end_target):])
        print("Restored!")
    else:
        print("End not found")
else:
    print("Start not found")

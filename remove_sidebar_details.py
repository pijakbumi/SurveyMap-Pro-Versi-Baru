with open('src/App.tsx', 'r') as f:
    content = f.read()

start_marker = "                      {/* Vertices list and add controls */}"
end_marker = "                      {/* Actions */}"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + content[end_idx:]
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Successfully removed the sidebar sections.")
else:
    print("Could not find markers.")

with open('src/App.tsx', 'r') as f:
    lines = f.readlines()

for i, line in enumerate(lines[-30:]):
    print(f"{len(lines) - 30 + i}: {line}", end='')

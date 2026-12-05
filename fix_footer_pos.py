with open('src/App.tsx', 'r') as f:
    content = f.read()

target = "        </div>\n      </div>\n      \n      <Footer />"
      
replacement = "        </div>\n        <Footer />\n      </div>"

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Replaced!")
else:
    print("Not found!")

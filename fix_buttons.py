import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = r"(\s*</ul>\s*</div>\s*</div>\s*<div className=\"flex gap-3 pt-2\">)"
replacement = r"""
                      </ul>
                      <div className="flex items-center justify-start gap-2 pt-2 mt-2 border-t border-slate-200/50">
                        <span className="text-[9px] text-slate-500 font-bold">Unduh Template:</span>
                        <button 
                          type="button" 
                          onClick={() => handleDownloadTemplateBatch('csv')}
                          className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                        >
                          <FileDown className="w-3 h-3" /> CSV
                        </button>
                        <span className="text-[9px] text-slate-300">|</span>
                        <button 
                          type="button" 
                          onClick={() => handleDownloadTemplateBatch('txt')}
                          className="text-[9px] text-[#1B3F79] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                        >
                          <FileDown className="w-3 h-3" /> TXT
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">"""

new_content, count = re.subn(target, replacement, content, count=1)
if count > 0:
    with open('src/App.tsx', 'w') as f:
        f.write(new_content)
    print("Successfully added buttons.")
else:
    print("Regex failed to match.")

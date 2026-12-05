import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Remove background from Format Kolom
old_format_div = '<div className="text-[10px] text-slate-500 font-bold leading-normal bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">'
new_format_div = '<div className="text-[10px] text-slate-500 font-bold leading-normal space-y-1 pt-1">'
if old_format_div in content:
    content = content.replace(old_format_div, new_format_div)
    print("Background removed from Format Kolom.")
else:
    print("Could not find the old Format Kolom div.")

# 2. Add Unduh Template buttons in Batch
# Target:
old_ul_end = '''                      </ul>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">'''
new_ul_end = '''                      </ul>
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
                  <div className="flex gap-3 pt-2">'''
if old_ul_end in content:
    content = content.replace(old_ul_end, new_ul_end)
    print("Added Unduh Template buttons in Batch.")
else:
    print("Could not find the target to add Unduh Template buttons.")
    
with open('src/App.tsx', 'w') as f:
    f.write(content)

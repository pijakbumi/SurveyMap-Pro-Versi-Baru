import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                  </div>
                </form>
              )}
            </div>

          </div>
        )}
      </SidebarNav>"""

replacement = """                  </div>
                </form>
              )}
              
              {currentAppTab === 'CONVERTER' && activeTab !== 'BATCH' && (
                <div className="border-t border-slate-200/80 pt-4 mt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                      className="text-xs font-bold text-[#1B3F79] flex items-center gap-1.5 hover:text-[#2455A2] transition-colors cursor-pointer uppercase tracking-wider"
                    >
                      <History className="w-3.5 h-3.5 text-[#1B3F79]" />
                      <span>Riwayat Konversi</span>
                      <span className="bg-[#E9EEF2] text-[#1B3F79] text-[9px] font-mono px-1.5 py-0.2 rounded font-extrabold border border-[#D1DCE3]">
                        {history.length}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${isHistoryOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {history.length > 0 && (
                      <button
                        onClick={handleClearAllHistory}
                        className="text-[9px] text-red-600 hover:bg-red-50 hover:border-red-200 border border-transparent p-1 rounded font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Hapus
                      </button>
                    )}
                  </div>
                  {isHistoryOpen && (
                    <CoordinateHistory
                      historyList={history}
                      onSelectHistory={handleRestoreHistory}
                      onDeleteHistory={handleDeleteHistoryItem}
                      onClearAll={handleClearAllHistory}
                      embedded={true}
                    />
                  )}
                </div>
              )}
            </div>

          </div>
        )}
      </SidebarNav>"""

new_content, count = re.subn(target, replacement, content, count=1)
if count > 0:
    with open('src/App.tsx', 'w') as f:
        f.write(new_content)
    print("Riwayat Konversi restored successfully.")
else:
    print("Could not find the target text.")

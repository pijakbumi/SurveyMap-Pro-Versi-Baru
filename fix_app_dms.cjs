const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const dmsTarget = `                        </div>
                      </div>

                    </div>
                  )}
                  {/* UTM */}`;

const dmsReplace = `                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium leading-relaxed px-1 mt-2">
                        <strong className="text-slate-700">Deteksi Zona Otomatis:</strong> UTM & TM-3 akan disesuaikan otomatis berdasarkan format DMS.
                      </p>
                    </div>
                  )}
                  {/* UTM */}`;

content = content.replace(dmsTarget, dmsReplace);

fs.writeFileSync('src/App.tsx', content);
console.log('DMS Done!');

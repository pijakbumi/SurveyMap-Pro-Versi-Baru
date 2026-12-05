const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// The GEO block - less strict target
const geoTarget = `                        </div>
                      </div>

                    </div>
                  )}
                  {/* DMS (Derajat Menit Detik) */}`;

const geoReplace = `                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium leading-relaxed px-1 mt-2">
                        <strong className="text-slate-700">Deteksi Zona Otomatis:</strong> Nilai Zona UTM dan Sub-zona TM-3 akan secara otomatis terdeteksi berdasarkan koordinat geografis yang diinputkan.
                      </p>
                    </div>
                  )}
                  {/* DMS (Derajat Menit Detik) */}`;

content = content.replace(geoTarget, geoReplace);

fs.writeFileSync('src/App.tsx', content);
console.log('GEO Done!');

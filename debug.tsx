                              className="text-slate-400 hover:text-[#1B3F79] p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                            >
                              {copiedField === 'tm3_x' ? <Check className="w-3.5 h-3.5 text-[#1B3F79]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                        </div>
                        <div className="flex items-center justify-between py-2.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] text-slate-500 font-sans font-bold uppercase tracking-wider">Northing (Y)</span>
                            <span className="text-[#1B3F79] font-black text-sm truncate">{results.tm3.y.toFixed(4)} m</span>
                          </div>
                          
                            <button
                              onClick={() => handleCopy(results.tm3.y.toFixed(4), 'tm3_y')}
                              className="text-slate-400 hover:text-[#1B3F79] p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                            >
                              {copiedField === 'tm3_y' ? <Check className="w-3.5 h-3.5 text-[#1B3F79]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            </div>
            )}

            {/* Interactive Leaflet Map Visualizer */}
            {!(activeTab === 'BATCH' && isBatchMapHidden && currentAppTab === 'CONVERTER') && (
            <div className={`flex flex-col min-h-[500px] xl:min-h-0 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative ${currentAppTab === 'CONVERTER' ? 'xl:col-span-8' : 'xl:col-span-12'}`}>
              <div className="flex-1 w-full h-full relative z-10">
                <MapComponent 
                key={currentAppTab}
                activeCoord={activeMapCoord} 
                onMapClick={handleMapClick} 
                batchCoords={batchList}
                appTab={currentAppTab}
                onSelectBatchItem={(id) => {
                  const item = batchList.find(b => b.id === id);
                  if (
                    item && 
                    item.isValid && 
                    item.lat !== null && 
                    item.lon !== null &&
                    typeof item.lat === 'number' && 
                    typeof item.lon === 'number' &&
                    !isNaN(item.lat) && 
                    !isNaN(item.lon) && 
                    isFinite(item.lat) && 
                    isFinite(item.lon)
                  ) {
                    setActiveMapCoord({ lat: item.lat, lon: item.lon });
                  }
                }}
                polygons={polygons}
                selectedPolygonId={selectedPolygonId}
                draftPolygonVertices={draftVertices}
                isDraftingMode={isDrafting && currentAppTab === 'HITUNG_LUAS'}
                isSnapToVertex={isSnapEnabled}
                isShowDimensions={isShowDimensions}
                onSelectPolygon={(id) => {
                  setSelectedPolygonId(id);
                  const poly = polygons.find(p => p.id === id);
                  if (poly) {
                    const validCoords = poly.coordinates.filter(
                      c => c && typeof c.lat === 'number' && typeof c.lon === 'number' &&
                      !isNaN(c.lat) && !isNaN(c.lon) && isFinite(c.lat) && isFinite(c.lon)
                    );
                    if (validCoords.length > 0) {
                      let latSum = 0;
                      let lonSum = 0;
                      validCoords.forEach(c => {
                        latSum += c.lat;
                        lonSum += c.lon;
                      });
                      setActiveMapCoord({
                        lat: latSum / validCoords.length,
                        lon: lonSum / validCoords.length
                      });
                    }
                  }
                }}
              />
              {currentAppTab === 'HITUNG_LUAS' && (isDrafting ? draftVertices.length > 0 : selectedPolygonId !== null) && (
                <div className="absolute bottom-6 left-6 z-[1000] bg-white/70 backdrop-blur-md border border-slate-200/50 p-3.5 rounded-2xl shadow-xl pointer-events-auto animate-fade-in min-w-[260px] sm:min-w-[320px]">
                  {(() => {
                    const coords = isDrafting ? draftVertices : (polygons.find(p => p.id === selectedPolygonId)?.coordinates || []);
                    if (coords.length === 0) return null;
                    const area = calculateArea(coords);
                    const perimeter = calculatePerimeter(coords);
                    
                    return (
                      <>
                        <h4 className="text-xs font-black text-[#1B3F79] mb-1">Daftar Titik Batas ({coords.length} Titik)</h4>
                        <div className="max-h-[120px] overflow-y-auto pr-1 my-2 space-y-1 custom-scrollbar">
                          {coords.map((c, idx) => {
                            const itemResults = convertFromGeo(c.lat, c.lon);
                            let displayText = '';
                            if (luasCoordSystem === 'DD') {
                              displayText = `${c.lat.toFixed(5)}, ${c.lon.toFixed(5)}`;
                            } else if (luasCoordSystem === 'DMS') {
                              const dmsLat = DESIMAL_KE_DMS(c.lat);
                              const dmsLon = DESIMAL_KE_DMS(c.lon);
                              const latDir = c.lat >= 0 ? 'LU' : 'LS';
                              const lonDir = c.lon >= 0 ? 'BT' : 'BB';
                              displayText = `${Math.abs(dmsLat.d)}°${dmsLat.m}'${dmsLat.s.toFixed(1)}"${latDir}, ${Math.abs(dmsLon.d)}°${dmsLon.m}'${dmsLon.s.toFixed(1)}"${lonDir}`;
                            } else if (luasCoordSystem === 'UTM') {
                              displayText = `X:${itemResults.utm.x.toFixed(2)} Y:${itemResults.utm.y.toFixed(2)} (${itemResults.utm.zone}${itemResults.utm.hemi})`;
                            } else if (luasCoordSystem === 'TM3') {
                              displayText = `X:${itemResults.tm3.x.toFixed(2)} Y:${itemResults.tm3.y.toFixed(2)} (${itemResults.tm3.zone})`;
                            }
                            
                            return (
                              <div key={idx} className="flex items-center gap-2 text-[10px] font-mono border-b border-slate-50 pb-1.5 last:border-0 last:pb-0">
                                <span className="font-bold text-[#1B3F79] w-8 shrink-0">Pt {idx + 1}</span>
                                <span className="text-slate-800 break-all">{displayText}</span>
                              </div>
                            );
                          })}
                        </div>
                        {coords.length >= 3 && (
                          <div className="space-y-2 mt-3 border-t border-slate-100 pt-2">
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-[10px] text-slate-500 font-bold">Estimasi Luas Saat Ini</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{Math.floor(area.luasSqm).toLocaleString('id-ID')} m²</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-slate-100 pb-1.5">
                              <span className="text-[10px] text-slate-500 font-bold">Keliling</span>
                              <span className="text-sm font-black text-slate-800 font-mono">{perimeter.toLocaleString('id-ID', {maximumFractionDigits: 2})} m</span>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            )}
          </div>
          {/* Close Master Grid */}
          </div>
      </main>
      )}

      {/* 3. ARCHIVE APP TAB */}

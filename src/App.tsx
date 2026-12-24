import React, { useState, useEffect } from 'react';
import { 
  CoordinateType, 
  GeographicCoord, 
  UtmCoord, 
  Tm3Coord, 
  ConversionHistoryItem, 
  ValidationError,
  BatchCoordinateItem,
  BidangTanah
} from './types';
import { 
  convertFromGeo, 
  convertFromUtm, 
  convertFromTm3, 
  DESIMAL_KE_DMS,
  DMS_KE_DESIMAL
} from './utils/coordinateMath';
import { generateBatchDXF } from './utils/dxfGenerator';
import MapComponent from './components/MapComponent';
import CoordinateHistory from './components/CoordinateHistory';
import SidebarNav from './components/SidebarNav';
import MobileBottomNav, { MobileViewMode } from './components/MobileBottomNav';
import Footer from './components/Footer';
import SupportModal from './components/SupportModal';
import { 
  Globe, 
  Layers, 
  MapPin, 
  Copy, 
  Check, 
  RefreshCw, 
  AlertTriangle, 
  FileSpreadsheet, 
  Compass, 
  BookOpen, 
  Sparkles,
  Map,
  Trash2,
  Download,
  UploadCloud,
  Plus,
  Archive, ChevronRight, ChevronLeft,
  Ruler,
  Sliders,
  Undo,
  FileDown,
  X,
  History,
  ChevronDown,
  Instagram,
  Mail,
  Heart,
  ExternalLink,
  Crosshair,
  BookmarkPlus,
  Eye
} from 'lucide-react';

export default function App() {
  // --- SURVEYMAP PRO GLOBAL NAVIGATION STATE ---
  const [currentAppTab, setCurrentAppTab] = useState<'CONVERTER' | 'HITUNG_LUAS'>('CONVERTER');
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<MobileViewMode>('CONVERTER');

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(true);
  const [isBatchMapHidden, setIsBatchMapHidden] = useState<boolean>(false);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [showBatchMap, setShowBatchMap] = useState<boolean>(false);
  const [copyFormatMode, setCopyFormatMode] = useState<'COMMA' | 'TAB'>('COMMA');
  const [tm3ZoneMode, setTm3ZoneMode] = useState<'AUTO' | 'MANUAL'>('AUTO');
  const [smartPasteText, setSmartPasteText] = useState<string>('');
  const [smartPasteFeedback, setSmartPasteFeedback] = useState<string | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState<boolean>(false);
  const [userGpsLocation, setUserGpsLocation] = useState<{
    lat: number;
    lon: number;
    accuracy: number;
    timestamp: number;
  } | null>(null);

  const handleTabChange = (tab: 'CONVERTER' | 'HITUNG_LUAS') => {
    setCurrentAppTab(tab);
    setMobileView(tab);
    setIsInspectorOpen(true);
    if (tab === 'HITUNG_LUAS') {
      setActiveTab('BIDANG');
    } else {
      if (activeTab === 'BIDANG') {
        setActiveTab('GEO');
      }
    }
  };

  const [profileName, setProfileName] = useState<string>('ARFIKA ANANG');
  const [officeName, setOfficeName] = useState<string>('KANTOR PERTANAHAN');
  const [simulatedAccuracy, setSimulatedAccuracy] = useState<number>(7.1);
  const [isGpsFix, setIsGpsFix] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  
  // Peralatan Survey widget states
  const [activeSurveyTool, setActiveSurveyTool] = useState<'NONE' | 'KOMPAS' | 'JARAK' | 'OFFSET'>('NONE');
  const [manualCompassHeading, setManualCompassHeading] = useState<number>(245);
  
  // Jarak & Azimuth tool states
  const [calcPt1Lat, setCalcPt1Lat] = useState<string>('-7.8855');
  const [calcPt1Lon, setCalcPt1Lon] = useState<string>('110.3322');
  const [calcPt2Lat, setCalcPt2Lat] = useState<string>('-7.8890');
  const [calcPt2Lon, setCalcPt2Lon] = useState<string>('110.3350');
  const [calcDistResult, setCalcDistResult] = useState<number | null>(null);
  const [calcAzimuthResult, setCalcAzimuthResult] = useState<number | null>(null);

  // Offset Koordinat tool states
  const [offsetBaseLat, setOffsetBaseLat] = useState<string>('-7.8855');
  const [offsetBaseLon, setOffsetBaseLon] = useState<string>('110.3322');
  const [offsetAzimuth, setOffsetAzimuth] = useState<string>('45');
  const [offsetDistance, setOffsetDistance] = useState<string>('120');
  const [offsetResult, setOffsetResult] = useState<GeographicCoord | null>(null);

  // Active Input Tab for Converter: 'GEO' (DD), 'DMS', 'UTM', 'TM3', 'BATCH', 'BIDANG'
  const [activeTab, setActiveTab] = useState<CoordinateType>('GEO');

  // 1. Geografis DD Inputs
  const [latInput, setLatInput] = useState<string>('-7.8855');
  const [lonInput, setLonInput] = useState<string>('110.3322');

  // 2. Geografis DMS Inputs (LU/LS and BT/BB)
  const [dmsLatD, setDmsLatD] = useState<string>('7');
  const [dmsLatM, setDmsLatM] = useState<string>('53');
  const [dmsLatS, setDmsLatS] = useState<string>('7.78');
  const [dmsLatDir, setDmsLatDir] = useState<'N' | 'S'>('S');

  const [dmsLonD, setDmsLonD] = useState<string>('110');
  const [dmsLonM, setDmsLonM] = useState<string>('19');
  const [dmsLonS, setDmsLonS] = useState<string>('55.89');
  const [dmsLonDir, setDmsLonDir] = useState<'E' | 'W'>('E');

  // 3. UTM Inputs
  const [utmX, setUtmX] = useState<string>('426365.1200');
  const [utmY, setUtmY] = useState<string>('9128345.8200');
  const [utmZone, setUtmZone] = useState<number>(49);
  const [utmHemi, setUtmHemi] = useState<'N' | 'S'>('S');

  // 4. TM-3 Inputs
  const [tm3X, setTm3X] = useState<string>('241285.5000');
  const [tm3Y, setTm3Y] = useState<string>('1428510.4000');
  const [tm3Zone, setTm3Zone] = useState<string>('49.1');

  // Converted outputs (Initial state set to Bantul coordinates)
  const [results, setResults] = useState<{
    geo: GeographicCoord;
    utm: UtmCoord;
    tm3: Tm3Coord;
  }>(() => convertFromGeo(-7.885494, 110.332192));

  const [exportPdfSettings, setExportPdfSettings] = useState<{
    isOpen: boolean;
    polygon: BidangTanah | null;
    basemap: string;
    coordinateSystem: string;
  }>({
    isOpen: false,
    polygon: null,
    basemap: 'none',
    coordinateSystem: 'utm'
  });

  const [previewHtml, setPreviewHtml] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (exportPdfSettings.isOpen && exportPdfSettings.polygon) {
      import('./utils/reportGenerator').then(mod => {
        mod.generateReportHTML(exportPdfSettings.polygon!, {
          basemap: exportPdfSettings.basemap,
          coordinateSystem: exportPdfSettings.coordinateSystem
        }).then(html => {
          if (active) setPreviewHtml(html);
        });
      });
    } else {
      setPreviewHtml('');
    }
    return () => { active = false; };
  }, [exportPdfSettings.isOpen, exportPdfSettings.basemap, exportPdfSettings.coordinateSystem, exportPdfSettings.polygon]);

  const [activeMapCoord, _setActiveMapCoord] = useState<GeographicCoord | null>({
    lat: -7.885494,
    lon: 110.332192,
  });

  const setActiveMapCoord = (coord: GeographicCoord | null | ((prev: GeographicCoord | null) => GeographicCoord | null)) => {
    if (typeof coord === 'function') {
      _setActiveMapCoord(prev => {
        const next = coord(prev);
        if (next && (isNaN(next.lat) || isNaN(next.lon) || !isFinite(next.lat) || !isFinite(next.lon) || next.lat < -90 || next.lat > 90 || next.lon < -180 || next.lon > 180)) {
          console.warn('Blocked setting invalid activeMapCoord', next);
          return null;
        }
        return next;
      });
    } else {
      if (coord && (isNaN(coord.lat) || isNaN(coord.lon) || !isFinite(coord.lat) || !isFinite(coord.lon) || coord.lat < -90 || coord.lat > 90 || coord.lon < -180 || coord.lon > 180)) {
        console.warn('Blocked setting invalid activeMapCoord', coord);
        _setActiveMapCoord(null);
      } else {
        _setActiveMapCoord(coord);
      }
    }
  };

  // Validation States
  const [errors, setErrors] = useState<ValidationError[]>([]);

  // History Log State
  const [history, setHistory] = useState<ConversionHistoryItem[]>([]);

  // Clipboard Copied State
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Polygons / Saved Land Parcels states
  const [polygons, setPolygons] = useState<BidangTanah[]>([]);
  const [draftVertices, setDraftVertices] = useState<GeographicCoord[]>([]);
  const [isDrafting, setIsDrafting] = useState<boolean>(false);
  const [isSnapEnabled, setIsSnapEnabled] = useState<boolean>(true);
  const [isShowDimensions, setIsShowDimensions] = useState<boolean>(true);
  const [draftNama, setDraftNama] = useState<string>('');
  const [selectedPolygonId, setSelectedPolygonId] = useState<string | null>(null);
  const [luasCoordSystem, setLuasCoordSystem] = useState<'DD' | 'DMS' | 'UTM' | 'TM3'>('DD');

  // Manual Coordinate Input States for Hitung Luas / Tambah Titik
  const [manualLat, setManualLat] = useState<string>('');
  const [manualLon, setManualLon] = useState<string>('');

  const [manualDmsLatDeg, setManualDmsLatDeg] = useState<string>('');
  const [manualDmsLatMin, setManualDmsLatMin] = useState<string>('');
  const [manualDmsLatSec, setManualDmsLatSec] = useState<string>('');
  const [manualDmsLatDir, setManualDmsLatDir] = useState<'LU' | 'LS'>('LS');

  const [manualDmsLonDeg, setManualDmsLonDeg] = useState<string>('');
  const [manualDmsLonMin, setManualDmsLonMin] = useState<string>('');
  const [manualDmsLonSec, setManualDmsLonSec] = useState<string>('');
  const [manualDmsLonDir, setManualDmsLonDir] = useState<'BT' | 'BB'>('BT');

  const [manualUtmX, setManualUtmX] = useState<string>('');
  const [manualUtmY, setManualUtmY] = useState<string>('');
  const [manualUtmZone, setManualUtmZone] = useState<string>('49');
  const [manualUtmHemi, setManualUtmHemi] = useState<'N' | 'S'>('S');

  const [manualTm3X, setManualTm3X] = useState<string>('');
  const [manualTm3Y, setManualTm3Y] = useState<string>('');
  const [manualTm3Zone, setManualTm3Zone] = useState<string>('49.1');

  const syncManualLuasInputs = (lat: number, lon: number) => {
    if (isNaN(lat) || isNaN(lon)) return;
    setManualLat(lat.toFixed(4));
    setManualLon(lon.toFixed(4));

    const dmsLat = DESIMAL_KE_DMS(lat);
    const dmsLon = DESIMAL_KE_DMS(lon);
    
    setManualDmsLatDeg(Math.abs(dmsLat.d).toString());
    setManualDmsLatMin(dmsLat.m.toString());
    setManualDmsLatSec(dmsLat.s.toFixed(2));
    setManualDmsLatDir(lat >= 0 ? 'LU' : 'LS');

    setManualDmsLonDeg(Math.abs(dmsLon.d).toString());
    setManualDmsLonMin(dmsLon.m.toString());
    setManualDmsLonSec(dmsLon.s.toFixed(2));
    setManualDmsLonDir(lon >= 0 ? 'BT' : 'BB');

    try {
      const out = convertFromGeo(lat, lon);
      setManualUtmX(out.utm.x.toFixed(4));
      setManualUtmY(out.utm.y.toFixed(4));
      setManualUtmZone(out.utm.zone.toString());
      setManualUtmHemi(out.utm.hemi);

      setManualTm3X(out.tm3.x.toFixed(4));
      setManualTm3Y(out.tm3.y.toFixed(4));
      setManualTm3Zone(out.tm3.zone);
    } catch (e) {
      console.error(e);
    }
  };

  const handleTambahTitikManual = () => {
    let lat: number | null = null;
    let lon: number | null = null;
    let errorsFound: string[] = [];

    if (luasCoordSystem === 'DD') {
      const l = parseFloat(manualLat);
      const r = parseFloat(manualLon);
      if (isNaN(l) || isNaN(r)) {
        errorsFound.push("Format DD tidak valid.");
      } else if (l < -90 || l > 90 || r < -180 || r > 180) {
        errorsFound.push("DD di luar range (Lat -90 s.d 90, Lon -180 s.d 180).");
      } else {
        lat = l;
        lon = r;
      }
    } else if (luasCoordSystem === 'DMS') {
      const latDegVal = parseFloat(manualDmsLatDeg);
      const latMinVal = parseFloat(manualDmsLatMin);
      const latSecVal = parseFloat(manualDmsLatSec);
      
      const lonDegVal = parseFloat(manualDmsLonDeg);
      const lonMinVal = parseFloat(manualDmsLonMin);
      const lonSecVal = parseFloat(manualDmsLonSec);

      if (
        isNaN(latDegVal) || isNaN(latMinVal) || isNaN(latSecVal) ||
        isNaN(lonDegVal) || isNaN(lonMinVal) || isNaN(lonSecVal)
      ) {
        errorsFound.push("Format DMS tidak lengkap atau tidak valid.");
      } else {
        let latDec = Math.abs(latDegVal) + (latMinVal / 60) + (latSecVal / 3600);
        if (manualDmsLatDir === 'LS') latDec = -latDec;

        let lonDec = Math.abs(lonDegVal) + (lonMinVal / 60) + (lonSecVal / 3600);
        if (manualDmsLonDir === 'BB') lonDec = -lonDec;

        if (latDec < -90 || latDec > 90 || lonDec < -180 || lonDec > 180) {
          errorsFound.push("DMS di luar range (Lat -90 s.d 90, Lon -180 s.d 180).");
        } else {
          lat = latDec;
          lon = lonDec;
        }
      }
    } else if (luasCoordSystem === 'UTM') {
      const x = parseFloat(manualUtmX);
      const y = parseFloat(manualUtmY);
      const zone = parseInt(manualUtmZone);
      const hemi = manualUtmHemi;

      if (isNaN(x) || isNaN(y) || isNaN(zone)) {
        errorsFound.push("Format UTM tidak valid.");
      } else {
        try {
          const converted = convertFromUtm(x, y, zone, hemi);
          if (converted && converted.geo && !isNaN(converted.geo.lat) && !isNaN(converted.geo.lon)) {
            lat = converted.geo.lat;
            lon = converted.geo.lon;
          } else {
            errorsFound.push("Gagal konversi UTM ke Geografis.");
          }
        } catch (e: any) {
          errorsFound.push(e.message || "Gagal konversi UTM ke Geografis.");
        }
      }
    } else if (luasCoordSystem === 'TM3') {
      const x = parseFloat(manualTm3X);
      const y = parseFloat(manualTm3Y);
      const zone = manualTm3Zone;

      if (isNaN(x) || isNaN(y) || !zone) {
        errorsFound.push("Format TM-3 tidak valid.");
      } else {
        try {
          const converted = convertFromTm3(x, y, zone);
          if (converted && converted.geo && !isNaN(converted.geo.lat) && !isNaN(converted.geo.lon)) {
            lat = converted.geo.lat;
            lon = converted.geo.lon;
          } else {
            errorsFound.push("Gagal konversi TM-3 ke Geografis.");
          }
        } catch (e: any) {
          errorsFound.push(e.message || "Gagal konversi TM-3 ke Geografis.");
        }
      }
    }

    if (errorsFound.length > 0) {
      alert(errorsFound.join("\n"));
      return;
    }

    if (lat !== null && lon !== null) {
      const coord = { lat, lon };
      setDraftVertices(prev => [...prev, coord]);
      
      const out = convertFromGeo(lat, lon);
      setActiveMapCoord(coord);
      setResults(out);
      syncManualLuasInputs(lat, lon);
    }
  };

  // Batch states
  const [batchList, setBatchList] = useState<BatchCoordinateItem[]>([]);
  const [batchSourceType, setBatchSourceType] = useState<'GEO' | 'UTM' | 'TM3'>('GEO');
  const [batchRawInput, setBatchRawInput] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Live ticking clock in Indonesian format
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync manual heading changes if device orientation is unavailable or simulated
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null) {
        setManualCompassHeading(Math.round(360 - e.alpha));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // Sync Hitung Luas App Tab automatically to activeTab='BIDANG' for direct digitization
  useEffect(() => {
    if (currentAppTab === 'HITUNG_LUAS') {
      setActiveTab('BIDANG');
      if (!isDrafting) {
        setIsDrafting(true);
        setDraftVertices([]);
        setDraftNama(`Bidang ${polygons.length + 1}`);
      }
    }
  }, [currentAppTab]);

  // Calculator logic for distance & bearing
  const handleCalculateDistanceAndAzimuth = () => {
    const lat1 = parseFloat(calcPt1Lat);
    const lon1 = parseFloat(calcPt1Lon);
    const lat2 = parseFloat(calcPt2Lat);
    const lon2 = parseFloat(calcPt2Lon);
    
    if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
      alert('Mohon masukkan nilai koordinat secara lengkap.');
      return;
    }
    
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    const lat1Rad = lat1 * Math.PI / 180;
    const lat2Rad = lat2 * Math.PI / 180;
    const y = Math.sin(dLon) * Math.cos(lat2Rad);
    const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) -
              Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    bearing = (bearing + 360) % 360;
    
    setCalcDistResult(distance);
    setCalcAzimuthResult(bearing);
  };

  // Calculator logic for coordinate offset
  const handleCalculateOffset = () => {
    const lat = parseFloat(offsetBaseLat);
    const lon = parseFloat(offsetBaseLon);
    const az = parseFloat(offsetAzimuth);
    const dist = parseFloat(offsetDistance);
    
    if (isNaN(lat) || isNaN(lon) || isNaN(az) || isNaN(dist)) {
      alert('Mohon masukkan semua data offset secara lengkap.');
      return;
    }
    
    const R = 6371000; // Earth radius in meters
    const brng = az * Math.PI / 180;
    const dR = dist / R;
    
    const latRad = lat * Math.PI / 180;
    const lonRad = lon * Math.PI / 180;
    
    const endLat = Math.asin(Math.sin(latRad) * Math.cos(dR) +
                   Math.cos(latRad) * Math.sin(dR) * Math.cos(brng));
    const endLon = lonRad + Math.atan2(Math.sin(brng) * Math.sin(dR) * Math.cos(latRad),
                   Math.cos(dR) - Math.sin(latRad) * Math.sin(endLat));
    
    const resultCoord = {
      lat: endLat * 180 / Math.PI,
      lon: ((endLon * 180 / Math.PI) + 540) % 360 - 180
    };
    
    setOffsetResult(resultCoord);
  };

  // Helper date formatter
  const formatIndonesianDateTime = (date: Date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} • ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')} WIB`;
  };

  // Helper parser for batch coordinate import/paste
  const parseBatchCoordinates = (text: string, sourceType: 'GEO' | 'UTM' | 'TM3') => {
    const lines = text.split(/\r?\n/);
    const items: BatchCoordinateItem[] = [];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      let delimiter = ',';
      if (trimmed.includes('\t')) {
        delimiter = '\t';
      } else if (trimmed.includes(';')) {
        delimiter = ';';
      } else if (trimmed.includes(',') && !trimmed.includes(';')) {
        delimiter = ',';
      } else {
        delimiter = /\s+/ as any;
      }

      const parts = trimmed.split(delimiter).map(p => p.trim()).filter(Boolean);
      if (parts.length < 2) return;

      const id = `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 4)}`;
      
      if (sourceType === 'GEO') {
        let name = `Titik ${index + 1}`;
        let latVal = parseFloat(parts[0]);
        let lonVal = parseFloat(parts[1]);
        
        if (parts.length >= 3) {
          // Assume format is: Nama, Lat, Lon
          name = parts[0];
          latVal = parseFloat(parts[1]);
          lonVal = parseFloat(parts[2]);
        }

        if (isNaN(latVal) || isNaN(lonVal)) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: null, lon: null,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: 'Format angka koordinat tidak valid.'
          });
          return;
        }

        if (latVal < -90 || latVal > 90 || lonVal < -180 || lonVal > 180) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: latVal, lon: lonVal,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: 'Koordinat di luar batas bumi (Lat -90 s.d 90, Lon -180 s.d 180).'
          });
          return;
        }

        try {
          const converted = convertFromGeo(latVal, lonVal);
          items.push({
            id, name, inputRaw: trimmed,
            lat: latVal, lon: lonVal,
            utmX: converted.utm.x, utmY: converted.utm.y, utmZone: converted.utm.zone, utmHemi: converted.utm.hemi,
            tm3X: converted.tm3.x, tm3Y: converted.tm3.y, tm3Zone: converted.tm3.zone,
            isValid: true
          });
        } catch (err: any) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: latVal, lon: lonVal,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: err.message || 'Gagal menghitung konversi.'
          });
        }
      } else if (sourceType === 'UTM') {
        let xIdx = 0, yIdx = 1, zoneIdx = 2, hemiIdx = 3, nameIdx = -1;
        if (parts.length >= 5) {
          // Assume format is: Nama, Easting, Northing, Zona, Hemisfer
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3; hemiIdx = 4;
        }

        const xVal = parseFloat(parts[xIdx]);
        const yVal = parseFloat(parts[yIdx]);
        const zoneVal = parseInt(parts[zoneIdx]);
        let hemiVal = (parts[hemiIdx] || 'S').toUpperCase() as 'N' | 'S';
        let name = parts[nameIdx] || `Titik ${index + 1}`;

        if (hemiVal !== 'N' && hemiVal !== 'S') hemiVal = 'S';

        if (isNaN(xVal) || isNaN(yVal) || isNaN(zoneVal)) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: null, lon: null,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: 'Format UTM salah (butuh Easting, Northing, Zona, Hemisfer).'
          });
          return;
        }

        try {
          const converted = convertFromUtm(xVal, yVal, zoneVal, hemiVal);
          const isConvertedValid = converted && 
            typeof converted.geo.lat === 'number' && 
            typeof converted.geo.lon === 'number' && 
            !isNaN(converted.geo.lat) && 
            !isNaN(converted.geo.lon) && 
            isFinite(converted.geo.lat) && 
            isFinite(converted.geo.lon);

          items.push({
            id, name, inputRaw: trimmed,
            lat: isConvertedValid ? converted.geo.lat : null,
            lon: isConvertedValid ? converted.geo.lon : null,
            utmX: xVal, utmY: yVal, utmZone: zoneVal, utmHemi: hemiVal,
            tm3X: isConvertedValid ? converted.tm3.x : null,
            tm3Y: isConvertedValid ? converted.tm3.y : null,
            tm3Zone: isConvertedValid ? converted.tm3.zone : null,
            isValid: isConvertedValid,
            error: isConvertedValid ? undefined : 'Hasil konversi menghasilkan koordinat tidak valid (NaN).'
          });
        } catch (err: any) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: null, lon: null,
            utmX: xVal, utmY: yVal, utmZone: zoneVal, utmHemi: hemiVal,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: err.message || 'Gagal menghitung konversi UTM.'
          });
        }
      } else if (sourceType === 'TM3') {
        let xIdx = 0, yIdx = 1, zoneIdx = 2, nameIdx = -1;
        if (parts.length >= 4) {
          // Assume format is: Nama, Easting, Northing, Zona
          nameIdx = 0; xIdx = 1; yIdx = 2; zoneIdx = 3;
        }

        const xVal = parseFloat(parts[xIdx]);
        const yVal = parseFloat(parts[yIdx]);
        const zoneVal = parts[zoneIdx]?.replace(',', '.');
        let name = parts[nameIdx] || `Titik ${index + 1}`;

        if (isNaN(xVal) || isNaN(yVal) || !zoneVal) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: null, lon: null,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: null, tm3Y: null, tm3Zone: null,
            isValid: false,
            error: 'Format TM-3 salah (butuh Easting, Northing, Zona TM3).'
          });
          return;
        }

        try {
          const converted = convertFromTm3(xVal, yVal, zoneVal);
          const isConvertedValid = converted && 
            typeof converted.geo.lat === 'number' && 
            typeof converted.geo.lon === 'number' && 
            !isNaN(converted.geo.lat) && 
            !isNaN(converted.geo.lon) && 
            isFinite(converted.geo.lat) && 
            isFinite(converted.geo.lon);

          items.push({
            id, name, inputRaw: trimmed,
            lat: isConvertedValid ? converted.geo.lat : null,
            lon: isConvertedValid ? converted.geo.lon : null,
            utmX: isConvertedValid ? converted.utm.x : null,
            utmY: isConvertedValid ? converted.utm.y : null,
            utmZone: isConvertedValid ? converted.utm.zone : null,
            utmHemi: isConvertedValid ? converted.utm.hemi : null,
            tm3X: xVal, tm3Y: yVal, tm3Zone: zoneVal,
            isValid: isConvertedValid,
            error: isConvertedValid ? undefined : 'Hasil konversi menghasilkan koordinat tidak valid (NaN).'
          });
        } catch (err: any) {
          items.push({
            id, name, inputRaw: trimmed,
            lat: null, lon: null,
            utmX: null, utmY: null, utmZone: null, utmHemi: null,
            tm3X: xVal, tm3Y: yVal, tm3Zone: zoneVal,
            isValid: false,
            error: err.message || 'Gagal menghitung konversi TM-3.'
          });
        }
      }
    });

    return items;
  };

  const handleProcessBatch = () => {
    if (!batchRawInput.trim()) return;
    const parsed = parseBatchCoordinates(batchRawInput, batchSourceType);
    setBatchList(parsed);
  };

  const handleClearBatch = () => {
    setBatchList([]);
    setBatchRawInput('');
    localStorage.removeItem('gis_bpn_batch');
  };

  const handleCopyBatchToExcel = () => {
    if (batchList.length === 0) return;

    const header = ['Nama', 'Lintang (WGS84)', 'Bujur (WGS84)', 'UTM Easting (X)', 'UTM Northing (Y)', 'Zona UTM', 'UTM Hemi', 'TM3 Easting (X)', 'TM3 Northing (Y)', 'TM3 Zone', 'Status'].join('\t');
    
    const rows = batchList.map(item => {
      return [
        item.name,
        item.isValid && item.lat !== null ? item.lat.toFixed(4) : '-',
        item.isValid && item.lon !== null ? item.lon.toFixed(4) : '-',
        item.isValid && item.utmX !== null ? item.utmX.toFixed(4) : '-',
        item.isValid && item.utmY !== null ? item.utmY.toFixed(4) : '-',
        item.isValid && item.utmZone !== null ? item.utmZone : '-',
        item.isValid && item.utmHemi !== null ? item.utmHemi : '-',
        item.isValid && item.tm3X !== null ? item.tm3X.toFixed(4) : '-',
        item.isValid && item.tm3Y !== null ? item.tm3Y.toFixed(4) : '-',
        item.isValid && item.tm3Zone !== null ? item.tm3Zone : '-',
        item.isValid ? 'Valid' : `Error: ${item.error}`
      ].join('\t');
    });

    const fullText = [header, ...rows].join('\n');
    navigator.clipboard.writeText(fullText).then(() => {
      setCopiedField('batch_excel');
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const handleDownloadCSV = () => {
    if (batchList.length === 0) return;

    const header = ['Nama', 'Lintang (WGS84)', 'Bujur (WGS84)', 'UTM Easting (X)', 'UTM Northing (Y)', 'Zona UTM', 'UTM Hemi', 'TM3 Easting (X)', 'TM3 Northing (Y)', 'TM3 Zone', 'Status'].join(',');
    
    const rows = batchList.map(item => {
      return [
        `"${item.name.replace(/"/g, '""')}"`,
        item.isValid && item.lat !== null ? item.lat.toFixed(4) : '',
        item.isValid && item.lon !== null ? item.lon.toFixed(4) : '',
        item.isValid && item.utmX !== null ? item.utmX.toFixed(4) : '',
        item.isValid && item.utmY !== null ? item.utmY.toFixed(4) : '',
        item.isValid && item.utmZone !== null ? item.utmZone : '',
        item.isValid && item.utmHemi !== null ? item.utmHemi : '',
        item.isValid && item.tm3X !== null ? item.tm3X.toFixed(4) : '',
        item.isValid && item.tm3Y !== null ? item.tm3Y.toFixed(4) : '',
        item.isValid && item.tm3Zone !== null ? item.tm3Zone : '',
        item.isValid ? 'Valid' : `Error: ${item.error}`
      ].join(',');
    });

    const csvContent = "\ufeff" + [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'surveymap_batch_konversi.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate area from geographic vertices using TM-3 projection (conformal Transverse Mercator)
  const calculateArea = (coords: GeographicCoord[]): { luasSqm: number; luasHa: number } => {
    if (coords.length < 3) return { luasSqm: 0, luasHa: 0 };
    
    const projectedCoords = coords.map(c => {
      try {
        const out = convertFromGeo(c.lat, c.lon);
        return { x: out.tm3.x, y: out.tm3.y };
      } catch {
        return { x: 0, y: 0 };
      }
    });

    // Shoelace area formula
    let area = 0;
    const n = projectedCoords.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += projectedCoords[i].x * projectedCoords[j].y;
      area -= projectedCoords[j].x * projectedCoords[i].y;
    }
    area = Math.abs(area) / 2;

    return {
      luasSqm: area,
      luasHa: area / 10000
    };
  };

  const calculatePerimeter = (coords: GeographicCoord[]): number => {
    if (coords.length < 2) return 0;
    
    const projectedCoords = coords.map(c => {
      try {
        const out = convertFromGeo(c.lat, c.lon);
        return { x: out.tm3.x, y: out.tm3.y };
      } catch {
        return { x: 0, y: 0 };
      }
    });

    let perimeter = 0;
    const n = projectedCoords.length;
    for (let i = 0; i < n; i++) {
      if (i === n - 1 && n < 3) break;
      const j = (i + 1) % n;
      const dx = projectedCoords[i].x - projectedCoords[j].x;
      const dy = projectedCoords[i].y - projectedCoords[j].y;
      perimeter += Math.sqrt(dx * dx + dy * dy);
    }
    return perimeter;
  };

  // Sync batchList to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('gis_bpn_batch', JSON.stringify(batchList));
    } catch (e) {
      console.error('Failed to save batch list:', e);
    }
  }, [batchList]);

  // Sync saved parcels to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('gis_bpn_parcels', JSON.stringify(polygons));
    } catch (e) {
      console.error('Failed to save land parcels:', e);
    }
  }, [polygons]);

  // Initialize: Load history & trigger default conversion with defensive validation
  useEffect(() => {
    const saved = localStorage.getItem('gis_bpn_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validHistory = parsed.filter(h => h && typeof h === 'object' && h.id && h.inputType && h.geo);
          setHistory(validHistory);
        }
      } catch (e) {
        console.error('Failed to parse history:', e);
        try { localStorage.removeItem('gis_bpn_history'); } catch {}
      }
    }
    const savedBatch = localStorage.getItem('gis_bpn_batch');
    if (savedBatch) {
      try {
        const parsed = JSON.parse(savedBatch);
        if (Array.isArray(parsed)) {
          const validBatch = parsed
            .filter(b => b && typeof b === 'object' && b.id && b.name)
            .map(b => ({
              ...b,
              lat: typeof b.lat === 'number' && !isNaN(b.lat) && isFinite(b.lat) ? b.lat : null,
              lon: typeof b.lon === 'number' && !isNaN(b.lon) && isFinite(b.lon) ? b.lon : null,
              utmX: typeof b.utmX === 'number' && !isNaN(b.utmX) && isFinite(b.utmX) ? b.utmX : null,
              utmY: typeof b.utmY === 'number' && !isNaN(b.utmY) && isFinite(b.utmY) ? b.utmY : null,
              tm3X: typeof b.tm3X === 'number' && !isNaN(b.tm3X) && isFinite(b.tm3X) ? b.tm3X : null,
              tm3Y: typeof b.tm3Y === 'number' && !isNaN(b.tm3Y) && isFinite(b.tm3Y) ? b.tm3Y : null,
            }));
          setBatchList(validBatch);
        }
      } catch (e) {
        console.error('Failed to parse batch:', e);
        try { localStorage.removeItem('gis_bpn_batch'); } catch {}
      }
    }
    const savedParcels = localStorage.getItem('gis_bpn_parcels');
    if (savedParcels) {
      try {
        const parsed = JSON.parse(savedParcels);
        if (Array.isArray(parsed)) {
          const validPolygons = parsed
            .filter(p => p && typeof p === 'object' && p.id && Array.isArray(p.coordinates))
            .map(p => ({
              ...p,
              coordinates: p.coordinates.filter(
                (c: any) => c && typeof c.lat === 'number' && typeof c.lon === 'number' &&
                !isNaN(c.lat) && !isNaN(c.lon) && isFinite(c.lat) && isFinite(c.lon)
              )
            }))
            .filter(p => p.coordinates.length >= 3);
          setPolygons(validPolygons);
        }
      } catch (e) {
        console.error('Failed to parse parcels:', e);
        try { localStorage.removeItem('gis_bpn_parcels'); } catch {}
      }
    }
    syncDmsInputs(-7.885494, 110.332192);
  }, []);

  // Sync helper for DMS states
  const syncDmsInputs = (lat: number, lon: number) => {
    const latDms = DESIMAL_KE_DMS(lat);
    const lonDms = DESIMAL_KE_DMS(lon);

    setDmsLatD(Math.abs(latDms.d).toString());
    setDmsLatM(latDms.m.toString());
    setDmsLatS(latDms.s.toFixed(2));
    setDmsLatDir(lat >= 0 ? 'N' : 'S');

    setDmsLonD(Math.abs(lonDms.d).toString());
    setDmsLonM(lonDms.m.toString());
    setDmsLonS(lonDms.s.toFixed(2));
    setDmsLonDir(lon >= 0 ? 'E' : 'W');
  };

  // Save history helper
  const saveHistory = (item: ConversionHistoryItem) => {
    const updated = [item, ...history.filter(h => h.inputDescription !== item.inputDescription)].slice(0, 15);
    setHistory(updated);
    localStorage.setItem('gis_bpn_history', JSON.stringify(updated));
  };

  // Click handler to copy text
  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldId);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  // Reset inputs
  const handleReset = () => {
    setErrors([]);
    if (activeTab === 'GEO') {
      setLatInput('');
      setLonInput('');
    } else if (activeTab === 'DMS') {
      setDmsLatD('');
      setDmsLatM('');
      setDmsLatS('');
      setDmsLonD('');
      setDmsLonM('');
      setDmsLonS('');
    } else if (activeTab === 'UTM') {
      setUtmX('');
      setUtmY('');
    } else {
      setTm3X('');
      setTm3Y('');
    }
  };

  // Primary calculation trigger
  const handleCalculate = () => {
    const newErrors: ValidationError[] = [];
    setErrors([]);

    try {
      if (activeTab === 'GEO') {
        const lat = parseFloat(latInput);
        const lon = parseFloat(lonInput);

        if (isNaN(lat) || lat < -90 || lat > 90) {
          newErrors.push({ field: 'Lintang', message: 'Lintang harus bernilai antara -90° hingga 90°.' });
        }
        if (isNaN(lon) || lon < -180 || lon > 180) {
          newErrors.push({ field: 'Bujur', message: 'Bujur harus bernilai antara -180° hingga 180°.' });
        }

        if (newErrors.length > 0) {
          setErrors(newErrors);
          return;
        }

        const out = convertFromGeo(lat, lon);
        setResults(out);
        setActiveMapCoord(out.geo);
        syncDmsInputs(lat, lon);

        setUtmX(out.utm.x.toFixed(4));
        setUtmY(out.utm.y.toFixed(4));
        setUtmZone(out.utm.zone);
        setUtmHemi(out.utm.hemi);

        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');

        saveHistory({
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          inputType: 'GEO',
          inputDescription: `DD: ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
          geo: out.geo,
          utm: out.utm,
          tm3: out.tm3,
        });

      } else if (activeTab === 'DMS') {
        const latD = parseFloat(dmsLatD);
        const latM = parseFloat(dmsLatM);
        const latS = parseFloat(dmsLatS);

        const lonD = parseFloat(dmsLonD);
        const lonM = parseFloat(dmsLonM);
        const lonS = parseFloat(dmsLonS);

        if (isNaN(latD) || latD < 0 || latD > 90 || isNaN(latM) || latM < 0 || latM >= 60 || isNaN(latS) || latS < 0 || latS >= 60) {
          newErrors.push({ field: 'DMS Lintang', message: 'Input DMS Lintang tidak valid (Derajat 0-90, Menit 0-59, Detik 0-59.99).' });
        }
        if (isNaN(lonD) || lonD < 0 || lonD > 180 || isNaN(lonM) || lonM < 0 || lonM >= 60 || isNaN(lonS) || lonS < 0 || lonS >= 60) {
          newErrors.push({ field: 'DMS Bujur', message: 'Input DMS Bujur tidak valid (Derajat 0-180, Menit 0-59, Detik 0-59.99).' });
        }

        if (newErrors.length > 0) {
          setErrors(newErrors);
          return;
        }

        const latDec = dmsLatDir === 'S' ? -DMS_KE_DESIMAL(latD, latM, latS) : DMS_KE_DESIMAL(latD, latM, latS);
        const lonDec = dmsLonDir === 'W' ? -DMS_KE_DESIMAL(lonD, lonM, lonS) : DMS_KE_DESIMAL(lonD, lonM, lonS);

        const out = convertFromGeo(latDec, lonDec);
        setResults(out);
        setActiveMapCoord(out.geo);

        setLatInput(latDec.toFixed(4));
        setLonInput(lonDec.toFixed(4));

        setUtmX(out.utm.x.toFixed(4));
        setUtmY(out.utm.y.toFixed(4));
        setUtmZone(out.utm.zone);
        setUtmHemi(out.utm.hemi);

        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');

        saveHistory({
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          inputType: 'DMS',
          inputDescription: `${latD}°${latM}'${latS.toFixed(2)}\"\u00A0${dmsLatDir === 'S' ? 'LS' : 'LU'}, ${lonD}°${lonM}'${lonS.toFixed(2)}\"\u00A0${dmsLonDir === 'W' ? 'BB' : 'BT'}`,
          geo: out.geo,
          utm: out.utm,
          tm3: out.tm3,
        });

      } else if (activeTab === 'UTM') {
        const x = parseFloat(utmX);
        const y = parseFloat(utmY);

        if (isNaN(x) || x < 100000 || x > 900000) {
          newErrors.push({ field: 'UTM Easting', message: 'Easting UTM biasanya berkisar antara 100,000m hingga 900,000m.' });
        }
        if (isNaN(y) || y < 0 || y > 10000000) {
          newErrors.push({ field: 'UTM Northing', message: 'Northing UTM harus positif dan bernilai < 10,000,000m.' });
        }
        if (utmZone < 1 || utmZone > 60) {
          newErrors.push({ field: 'Zona UTM', message: 'Zona UTM harus bernilai antara 1 hingga 60.' });
        }

        if (newErrors.length > 0) {
          setErrors(newErrors);
          return;
        }

        const out = convertFromUtm(x, y, utmZone, utmHemi);
        setResults(out);
        setActiveMapCoord(out.geo);
        syncDmsInputs(out.geo.lat, out.geo.lon);

        setLatInput(out.geo.lat.toFixed(4));
        setLonInput(out.geo.lon.toFixed(4));

        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');

        saveHistory({
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          inputType: 'UTM',
          inputDescription: `Zona UTM ${utmZone}${utmHemi}\nX: ${x.toFixed(4)}, Y: ${y.toFixed(4)}`,
          geo: out.geo,
          utm: out.utm,
          tm3: out.tm3,
        });

      } else {
        const x = parseFloat(tm3X);
        const y = parseFloat(tm3Y);

        if (isNaN(x) || x < 10000 || x > 500000) {
          newErrors.push({ field: 'TM-3 Easting', message: 'Easting TM-3° biasanya berkisar antara 10,000m hingga 500,000m.' });
        }
        if (isNaN(y) || y < 100000 || y > 3000000) {
          newErrors.push({ field: 'TM-3 Northing', message: 'Northing TM-3° biasanya berkisar antara 100,000m hingga 3,000,000m.' });
        }

        const zoneParts = tm3Zone.split('.');
        if (zoneParts.length !== 2 || isNaN(parseInt(zoneParts[0])) || (zoneParts[1] !== '1' && zoneParts[1] !== '2')) {
          newErrors.push({ field: 'TM-3 Zona', message: 'Format Zona TM-3 harus [Zona UTM].[1 atau 2] (contoh: 48.2).' });
        }

        if (newErrors.length > 0) {
          setErrors(newErrors);
          return;
        }

        const out = convertFromTm3(x, y, tm3Zone);
        setResults(out);
        setActiveMapCoord(out.geo);
        syncDmsInputs(out.geo.lat, out.geo.lon);

        setLatInput(out.geo.lat.toFixed(4));
        setLonInput(out.geo.lon.toFixed(4));

        setUtmX(out.utm.x.toFixed(4));
        setUtmY(out.utm.y.toFixed(4));
        setUtmZone(out.utm.zone);
        setUtmHemi(out.utm.hemi);
        setTm3ZoneMode('MANUAL');

        saveHistory({
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          inputType: 'TM3',
          inputDescription: `TM-3 Zona ${tm3Zone}\nX: ${x.toFixed(4)}, Y: ${y.toFixed(4)}`,
          geo: out.geo,
          utm: out.utm,
          tm3: out.tm3,
        });
      }
    } catch (e: any) {
      console.error(e);
      newErrors.push({ field: 'General', message: e.message || 'Terjadi kesalahan kalkulasi proyeksi.' });
      setErrors(newErrors);
    }
  };

  const exportPolygonToPDF = (polygon: BidangTanah) => {
    setExportPdfSettings(prev => ({ ...prev, isOpen: true, polygon }));
  };

  const handleConfirmExportPDF = async () => {
    if (!exportPdfSettings.polygon) return;
    try {
      const { generateAndDownloadPDF } = await import('./utils/reportGenerator');
      await generateAndDownloadPDF(exportPdfSettings.polygon, {
        basemap: exportPdfSettings.basemap,
        coordinateSystem: exportPdfSettings.coordinateSystem
      });
      setExportPdfSettings(prev => ({ ...prev, isOpen: false }));
    } catch (err) {
      console.error(err);
      alert('Gagal membuat PDF laporan.');
    }
  };

  // Map click triggers updates

  const handleDownloadDXF = (crs: 'UTM' | 'TM3' = 'UTM') => {
    if (batchList.length === 0) return;
    
    const dxfContent = generateBatchDXF(batchList, crs);
    const blob = new Blob([dxfContent], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'hasil_konversi_batch.dxf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const handleMapClick = (lat: number, lon: number) => {
    const out = convertFromGeo(lat, lon);

    if (isDrafting && currentAppTab === 'HITUNG_LUAS') {
      setDraftVertices(prev => [...prev, { lat, lon }]);
      setActiveMapCoord(out.geo);
      setResults(out);
      syncManualLuasInputs(lat, lon);
      return;
    }

    if (activeTab === 'BATCH') {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      const name = `Peta Pt ${batchList.length + 1}`;
      const newItem: BatchCoordinateItem = {
        id,
        name,
        inputRaw: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        lat,
        lon,
        utmX: out.utm.x,
        utmY: out.utm.y,
        utmZone: out.utm.zone,
        utmHemi: out.utm.hemi,
        tm3X: out.tm3.x,
        tm3Y: out.tm3.y,
        tm3Zone: out.tm3.zone,
        isValid: true
      };
      setBatchList(prev => [...prev, newItem]);
      setActiveMapCoord(out.geo);
      return;
    }

    setResults(out);
    setActiveMapCoord(out.geo);

    setLatInput(lat.toFixed(4));
    setLonInput(lon.toFixed(4));

    syncDmsInputs(lat, lon);

    setUtmX(out.utm.x.toFixed(4));
    setUtmY(out.utm.y.toFixed(4));
    setUtmZone(out.utm.zone);
    setUtmHemi(out.utm.hemi);

    setTm3X(out.tm3.x.toFixed(4));
    setTm3Y(out.tm3.y.toFixed(4));
    setTm3Zone(out.tm3.zone);

    let desc = `Klik Peta: ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
    if (activeTab === 'DMS') {
      const latD = Math.floor(Math.abs(lat));
      const latM = Math.floor((Math.abs(lat) - latD) * 60);
      const latS = ((Math.abs(lat) - latD) * 60 - latM) * 60;
      const lonD = Math.floor(Math.abs(lon));
      const lonM = Math.floor((Math.abs(lon) - lonD) * 60);
      const lonS = ((Math.abs(lon) - lonD) * 60 - lonM) * 60;
      desc = `Klik Peta: ${latD}°${latM}'${latS.toFixed(2)}\"\u00A0${lat < 0 ? 'LS' : 'LU'}, ${lonD}°${lonM}'${lonS.toFixed(2)}\"\u00A0${lon < 0 ? 'BB' : 'BT'}`;
    } else if (activeTab === 'UTM') {
      desc = `Klik Peta: Zona ${out.utm.zone}${out.utm.hemi}\nX: ${out.utm.x.toFixed(4)}, Y: ${out.utm.y.toFixed(4)}`;
    } else if (activeTab === 'TM3') {
      desc = `Klik Peta: TM-3 Zona ${out.tm3.zone}\nX: ${out.tm3.x.toFixed(4)}, Y: ${out.tm3.y.toFixed(4)}`;
    }

    saveHistory({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      inputType: ['GEO', 'DMS', 'UTM', 'TM3'].includes(activeTab) ? activeTab : 'GEO',
      inputDescription: desc,
      geo: out.geo,
      utm: out.utm,
      tm3: out.tm3,
    });
  };

  // Restore history item
  const handleRestoreHistory = (item: ConversionHistoryItem) => {
    if (
      !item || 
      !item.geo || 
      typeof item.geo.lat !== 'number' || 
      typeof item.geo.lon !== 'number' || 
      isNaN(item.geo.lat) || 
      isNaN(item.geo.lon) || 
      !isFinite(item.geo.lat) || 
      !isFinite(item.geo.lon)
    ) {
      console.warn('Cannot restore history item with invalid coordinates');
      return;
    }
    setResults({
      geo: item.geo,
      utm: item.utm,
      tm3: item.tm3,
    });
    setActiveMapCoord({ ...item.geo });
    setTimeout(() => { document.getElementById('gis-map-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);

    setLatInput(item.geo.lat.toFixed(4));
    setLonInput(item.geo.lon.toFixed(4));

    syncDmsInputs(item.geo.lat, item.geo.lon);

    setUtmX(item.utm.x.toFixed(4));
    setUtmY(item.utm.y.toFixed(4));
    setUtmZone(item.utm.zone);
    setUtmHemi(item.utm.hemi);

    setTm3X(item.tm3.x.toFixed(4));
    setTm3Y(item.tm3.y.toFixed(4));
    setTm3Zone(item.tm3.zone);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem('gis_bpn_history', JSON.stringify(updated));
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('gis_bpn_history');
  };

  // Check if position is inside typical Indonesian borders
  const isInsideIndonesia = (lat: number, lon: number): boolean => {
    return lat >= -11.0 && lat <= 6.0 && lon >= 95.0 && lon <= 141.0;
  };

  const handleDownloadTemplateLuas = (format: 'csv' | 'txt' = 'csv') => {
    let fileContent = "";
    let mimeType = format === 'csv' ? 'text/csv' : 'text/plain';
    
    if (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\nTitik_1,-7.885494,110.332192\nTitik_2,-7.889000,110.335000\nTitik_3,-7.890000,110.330000";
      } else {
        fileContent = "Titik_1,-7.885494,110.332192\nTitik_2,-7.889000,110.335000\nTitik_3,-7.890000,110.330000";
      }
    } else if (luasCoordSystem === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\nTitik_1,426365.12,9128345.82,49,S\nTitik_2,426365.12,9128145.82,49,S\nTitik_3,426165.12,9128245.82,49,S";
      } else {
        fileContent = "Titik_1,426365.12,9128345.82,49,S\nTitik_2,426365.12,9128145.82,49,S\nTitik_3,426165.12,9128245.82,49,S";
      }
    } else if (luasCoordSystem === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\nTitik_1,241285.50,1428510.40,49.1\nTitik_2,241285.50,1428310.40,49.1\nTitik_3,241085.50,1428410.40,49.1";
      } else {
        fileContent = "Titik_1,241285.50,1428510.40,49.1\nTitik_2,241285.50,1428310.40,49.1\nTitik_3,241085.50,1428410.40,49.1";
      }
    }
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_import_${luasCoordSystem}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplateBatch = (format: 'csv' | 'txt' = 'csv') => {
    let fileContent = "";
    let mimeType = format === 'csv' ? 'text/csv' : 'text/plain';
    
    if (batchSourceType === 'GEO') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Lintang,Bujur\nTitik_1,-6.1754,106.8272\nTitik_2,-6.1931,106.8218";
      } else {
        fileContent = "Titik_1,-6.1754,106.8272\nTitik_2,-6.1931,106.8218";
      }
    } else if (batchSourceType === 'UTM') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona,Hemisfer\nTitik_1,702051.4,9317052.2,48,S\nTitik_2,702111.2,9317112.5,48,S";
      } else {
        fileContent = "Titik_1,702051.4,9317052.2,48,S\nTitik_2,702111.2,9317112.5,48,S";
      }
    } else if (batchSourceType === 'TM3') {
      if (format === 'csv') {
        fileContent = "Nama Titik,Easting,Northing,Zona_TM3\nTitik_1,202051.4,1517052.2,48.2\nTitik_2,202111.2,1517112.5,48.2";
      } else {
        fileContent = "Titik_1,202051.4,1517052.2,48.2\nTitik_2,202111.2,1517112.5,48.2";
      }
    }
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_batch_${batchSourceType}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportLuasBatch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        const sourceType = (luasCoordSystem === 'DD' || luasCoordSystem === 'DMS') ? 'GEO' : luasCoordSystem;
        const parsed = parseBatchCoordinates(text, sourceType);
        
        const newVertices = parsed
          .filter(p => p.isValid && p.lat !== null && p.lon !== null)
          .map(p => ({ lat: p.lat as number, lon: p.lon as number }));
          
        if (newVertices.length > 0) {
          setDraftVertices(prev => [...prev, ...newVertices]);
          const last = newVertices[newVertices.length - 1];
          const out = convertFromGeo(last.lat, last.lon);
          setActiveMapCoord({lat: last.lat, lon: last.lon});
          setResults(out);
          setErrors([]);
        } else {
          setErrors([{ field: 'Import Batch', message: 'Tidak ada koordinat valid ditemukan. Pastikan format input sesuai.' }]);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // DMS string generation
  const getDmsString = (val: number, isLat: boolean) => {
    const { d, m, s } = DESIMAL_KE_DMS(val);
    const suffix = isLat 
      ? (d >= 0 ? 'LU' : 'LS') 
      : (d >= 0 ? 'BT' : 'BB');
    return `${Math.abs(d)}° ${m}' ${s.toFixed(2)}" ${suffix}`;
  };

  // Close Export PDF Modal on Escape key
  useEffect(() => {
    if (!exportPdfSettings.isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportPdfSettings(prev => ({ ...prev, isOpen: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exportPdfSettings.isOpen]);

  const applyDetectedLocation = (lat: number, lon: number, accuracy: number) => {
    const out = convertFromGeo(lat, lon);
    setResults(out);
    setActiveMapCoord(out.geo);
    setLatInput(lat.toFixed(4));
    setLonInput(lon.toFixed(4));
    syncDmsInputs(lat, lon);
    setUtmX(out.utm.x.toFixed(4));
    setUtmY(out.utm.y.toFixed(4));
    setUtmZone(out.utm.zone);
    setUtmHemi(out.utm.hemi);
    setTm3X(out.tm3.x.toFixed(4));
    setTm3Y(out.tm3.y.toFixed(4));
    setTm3Zone(out.tm3.zone);
    setTm3ZoneMode('AUTO');
    syncManualLuasInputs(lat, lon);
    setSimulatedAccuracy(accuracy);
    setIsGpsFix(true);
    setUserGpsLocation({
      lat,
      lon,
      accuracy,
      timestamp: Date.now(),
    });
    setErrors([]);
  };

  // Smart Paste parser: splits coordinate pair from WhatsApp/GPS/Excel (comma, tab, space, semicolon)
  const applySmartCoordinatePair = (rawText: string): boolean => {
    const cleaned = rawText.trim();
    if (!cleaned) return false;

    // Extract numbers (handling negative sign and decimals)
    const tokens = cleaned
      .replace(/;/g, ' ')
      .split(/[\s,\t]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const nums: number[] = [];
    for (const tok of tokens) {
      const normalized = tok.replace(',', '.');
      if (/^-?\d+(\.\d+)?$/.test(normalized)) {
        const val = parseFloat(normalized);
        if (!isNaN(val) && isFinite(val)) {
          nums.push(val);
        }
      }
    }

    if (nums.length < 2) return false;

    const first = nums[0];
    const second = nums[1];
    setErrors([]);

    try {
      if (activeTab === 'GEO' || activeTab === 'DMS' || (Math.abs(first) <= 90 && Math.abs(second) <= 180)) {
        const lat = first;
        const lon = second;
        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return false;
        setLatInput(lat.toString());
        setLonInput(lon.toString());
        syncDmsInputs(lat, lon);
        const out = convertFromGeo(lat, lon);
        setResults(out);
        setActiveMapCoord(out.geo);
        setUtmX(out.utm.x.toFixed(4));
        setUtmY(out.utm.y.toFixed(4));
        setUtmZone(out.utm.zone);
        setUtmHemi(out.utm.hemi);
        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');
        setSmartPasteFeedback(`WGS84 terdeteksi (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        setTimeout(() => setSmartPasteFeedback(null), 3000);
        return true;
      } else if (activeTab === 'UTM') {
        setUtmX(first.toString());
        setUtmY(second.toString());
        const out = convertFromUtm(first, second, utmZone, utmHemi);
        setResults(out);
        setActiveMapCoord(out.geo);
        setLatInput(out.geo.lat.toFixed(4));
        setLonInput(out.geo.lon.toFixed(4));
        syncDmsInputs(out.geo.lat, out.geo.lon);
        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');
        setSmartPasteFeedback(`UTM ${utmZone}${utmHemi} terdeteksi (E ${first}, N ${second})`);
        setTimeout(() => setSmartPasteFeedback(null), 3000);
        return true;
      } else if (activeTab === 'TM3') {
        setTm3X(first.toString());
        setTm3Y(second.toString());
        const out = convertFromTm3(first, second, tm3Zone);
        setResults(out);
        setActiveMapCoord(out.geo);
        setLatInput(out.geo.lat.toFixed(4));
        setLonInput(out.geo.lon.toFixed(4));
        syncDmsInputs(out.geo.lat, out.geo.lon);
        setUtmX(out.utm.x.toFixed(4));
        setUtmY(out.utm.y.toFixed(4));
        setUtmZone(out.utm.zone);
        setUtmHemi(out.utm.hemi);
        setTm3ZoneMode('MANUAL');
        setSmartPasteFeedback(`TM-3° (${tm3Zone}) terdeteksi (X ${first}, Y ${second})`);
        setTimeout(() => setSmartPasteFeedback(null), 3000);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  };

  const handleFirstInputPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted && /[\s,\t;]/.test(pasted.trim())) {
      const applied = applySmartCoordinatePair(pasted);
      if (applied) {
        e.preventDefault();
      }
    }
  };

  const handleViewActiveOnMap = (coord?: GeographicCoord) => {
    if (coord) {
      setActiveMapCoord({ ...coord });
    } else if (results?.geo) {
      setActiveMapCoord({ ...results.geo });
    }
    if (activeTab === 'BATCH') {
      setShowBatchMap(true);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileView('MAP');
    }
  };

  const handleViewHistoryItemOnMap = (item: ConversionHistoryItem) => {
    handleRestoreHistory(item);
    if (activeTab === 'BATCH') {
      setShowBatchMap(true);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileView('MAP');
    }
  };

  const formatCoordinatePairForCopy = (val1: string, val2: string) => {
    return copyFormatMode === 'TAB' ? `${val1}\t${val2}` : `${val1}, ${val2}`;
  };

  const handleDetectUserLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrors([
        {
          field: 'Lokasi GPS',
          message: 'Peramban perangkat ini tidak mendukung fitur Geolocation GPS.',
        },
      ]);
      return;
    }

    setIsLocatingUser(true);
    setErrors([]);

    let bestAccuracy = Infinity;
    let hasReceivedFix = false;
    let watchId: number | null = null;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanupWatch = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (stopTimer !== null) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
    };

    const onPositionUpdate = (pos: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = pos.coords;
      if (
        typeof latitude !== 'number' ||
        typeof longitude !== 'number' ||
        isNaN(latitude) ||
        isNaN(longitude)
      ) {
        return;
      }

      const acc = typeof accuracy === 'number' && !isNaN(accuracy) ? accuracy : 10;
      if (!hasReceivedFix || acc < bestAccuracy) {
        hasReceivedFix = true;
        bestAccuracy = acc;
        applyDetectedLocation(latitude, longitude, acc);
      }

      if (acc <= 10) {
        cleanupWatch();
        setIsLocatingUser(false);
      }
    };

    // High-accuracy continuous watch for 4 seconds to lock onto the sharpest GPS fix
    try {
      watchId = navigator.geolocation.watchPosition(
        onPositionUpdate,
        (err) => {
          if (!hasReceivedFix) {
            // Fallback to standard accuracy if high-accuracy GPS times out on desktop/Wi-Fi
            navigator.geolocation.getCurrentPosition(
              (fallbackPos) => {
                onPositionUpdate(fallbackPos);
                cleanupWatch();
                setIsLocatingUser(false);
              },
              (fallbackErr) => {
                cleanupWatch();
                setIsLocatingUser(false);
                const msg =
                  fallbackErr.code === 1
                    ? 'Izin akses lokasi ditolak. Aktifkan izin lokasi di browser Anda.'
                    : 'Gagal mendeteksi sinyal lokasi terkini. Pastikan GPS atau layanan lokasi aktif.';
                setErrors([{ field: 'Lokasi GPS', message: msg }]);
              },
              { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
            );
          } else {
            cleanupWatch();
            setIsLocatingUser(false);
          }
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );

      stopTimer = setTimeout(() => {
        if (hasReceivedFix) {
          cleanupWatch();
          setIsLocatingUser(false);
        }
      }, 4500);
    } catch {
      setIsLocatingUser(false);
    }
  };

  const handleCopyAllResults = () => {
    const sep = copyFormatMode === 'TAB' ? '\t' : ', ';
    const text = [
      `WGS84\t${results.geo.lat.toFixed(4)}${sep}${results.geo.lon.toFixed(4)}`,
      `DMS\t${getDmsString(results.geo.lat, true)}${sep}${getDmsString(results.geo.lon, false)}`,
      `UTM (${results.utm.zone}${results.utm.hemi})\t${results.utm.x.toFixed(4)}${sep}${results.utm.y.toFixed(4)}`,
      `TM-3° (${results.tm3.zone})\t${results.tm3.x.toFixed(4)}${sep}${results.tm3.y.toFixed(4)}`
    ].join('\n');
    handleCopy(text, 'all_results');
  };

  const handleSaveCurrentPointToHistory = () => {
    saveHistory({
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      inputType: ['GEO', 'DMS', 'UTM', 'TM3'].includes(activeTab) ? activeTab : 'GEO',
      inputDescription: `TM-3° ${results.tm3.zone}: ${results.tm3.x.toFixed(4)}, ${results.tm3.y.toFixed(4)}`,
      geo: results.geo,
      utm: results.utm,
      tm3: results.tm3,
    });
  };

  const activeParcelCoords = isDrafting
    ? draftVertices
    : (polygons.find(p => p.id === selectedPolygonId)?.coordinates || []);
  const activeParcelArea = activeParcelCoords.length >= 3 ? calculateArea(activeParcelCoords) : { luasSqm: 0, luasHa: 0 };
  const activeParcelPerimeter = activeParcelCoords.length >= 2 ? calculatePerimeter(activeParcelCoords) : 0;

  // Task-driven map visibility:
  // - HITUNG_LUAS & single-point CONVERTER (GEO/DMS/UTM/TM3): always visible on desktop (lg+)
  // - BATCH tab: hidden by default (showBatchMap = false) for full-width table; optional toggle
  const isBatchTab = currentAppTab === 'CONVERTER' && activeTab === 'BATCH';
  const isDesktopMapVisible =
    currentAppTab === 'HITUNG_LUAS' || (isBatchTab ? showBatchMap : true);
  const shouldMountMap = isDesktopMapVisible || mobileView === 'MAP';
  const isConverterTwoColumnDesktop = currentAppTab === 'CONVERTER';

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col lg:flex-row bg-white text-[#142B3B] font-sans">
      {/* 1. DESKTOP LEFT WHITE NAVIGATION RAIL & MOBILE TOP WHITE BAR */}
      <SidebarNav
        currentTab={currentAppTab}
        onTabChange={handleTabChange}
        activeMapCoord={activeMapCoord}
        isInsideIndonesia={isInsideIndonesia}
        isInspectorOpen={isInspectorOpen}
        onToggleInspector={() => setIsInspectorOpen(!isInspectorOpen)}
        onOpenSupport={() => setShowSupportModal(true)}
      />

      {/* 2. ADAPTIVE WORKSPACE: PERMANENT MAP (SINGLE-POINT & HITUNG LUAS) vs FULL-WIDTH TABLE (BATCH) */}
      <div className="flex-1 flex h-[calc(100vh-60px)] lg:h-screen min-h-0 overflow-hidden relative min-w-0">
        {/* DOCKED FLAT WHITE INSPECTOR / CALCULATOR PANE */}
        <aside
          aria-label="Inspektor survei"
          className={`bg-white flex flex-col h-full z-20 min-w-0 ${
            mobileView === 'MAP' ? 'hidden' : 'flex'
          } ${
            currentAppTab === 'CONVERTER'
              ? isBatchTab
                ? showBatchMap
                  ? 'w-full lg:w-[620px] xl:w-[740px] 2xl:w-[860px] shrink-0 lg:border-r border-[#DDE4EA]'
                  : 'w-full flex-1'
                : 'w-full lg:w-[660px] xl:w-[760px] 2xl:w-[860px] shrink-0 lg:border-r border-[#DDE4EA]'
              : !isInspectorOpen
              ? 'w-full lg:hidden'
              : 'w-full lg:w-[390px] xl:w-[410px] shrink-0 lg:border-r border-[#DDE4EA]'
          }`}
        >
          {/* Flat Editorial Header */}
          <div className="px-5 py-3.5 border-b border-[#DDE4EA] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#245B78] font-semibold leading-none mb-1">
                SurveyMap Pro
              </p>
              <h1 className="font-sans text-base font-bold tracking-tight text-[#142B3B] leading-tight truncate">
                {currentAppTab === 'CONVERTER' ? 'Konversi Koordinat' : 'Hitung Luas Bidang'}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDetectUserLocation}
                disabled={isLocatingUser}
                className={`h-10 px-3 rounded-[4px] border text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isLocatingUser
                    ? 'border-[#168C86] bg-[#F2F5F7] text-[#168C86]'
                    : 'border-slate-300 bg-white text-[#245B78] hover:bg-[#F2F5F7] hover:text-[#142B3B]'
                }`}
                title="Deteksi lokasi terkini secara akurat menggunakan GPS"
              >
                <MapPin className={`w-3.5 h-3.5 ${isLocatingUser ? 'animate-pulse text-[#168C86]' : ''}`} />
                <span>{isLocatingUser ? 'Mendeteksi...' : 'Lokasi Saya'}</span>
                {userGpsLocation && !isLocatingUser && (
                  <span className="font-mono text-[11px] text-[#168C86]">
                    ±{Math.round(userGpsLocation.accuracy)}m
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSupportModal(true)}
                className="lg:hidden w-10 h-10 rounded-[4px] border border-slate-300 text-[#556775] hover:text-[#245B78] hover:bg-[#F2F5F7] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Informasi dan dukungan proyek"
              >
                <BookOpen className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Flat Hairline-Separated Content (Zero Nested Cards!) */}
          <div className="flex-1 overflow-y-auto drawer-scroll pb-6 lg:pb-0">
            {currentAppTab === 'CONVERTER' ? (
              <section
                role="tabpanel"
                aria-label="Panel Konversi Koordinat"
                className={
                  isConverterTwoColumnDesktop
                    ? 'w-full lg:grid lg:grid-cols-12 lg:divide-x lg:divide-[#DDE4EA] lg:min-h-full'
                    : 'divide-y divide-[#DDE4EA]'
                }
              >
                {/* LEFT COLUMN IN 2-COL MODE (OR TOP IN 1-COL MODE): 01 / INPUT + 03 / RIWAYAT */}
                <div
                  className={
                    isConverterTwoColumnDesktop
                      ? isBatchTab
                        ? showBatchMap
                          ? 'lg:col-span-5 divide-y divide-[#DDE4EA] min-w-0'
                          : 'lg:col-span-4 divide-y divide-[#DDE4EA] min-w-0'
                        : 'lg:col-span-6 divide-y divide-[#DDE4EA] min-w-0'
                      : 'divide-y divide-[#DDE4EA] min-w-0'
                  }
                >
                  {/* ========================================================= */}
                  {/* 01 / INPUT KOORDINAT                                      */}
                  {/* ========================================================= */}
                  <div className="px-5 py-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                        01 / Input Koordinat
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewActiveOnMap()}
                        className="lg:hidden text-xs font-semibold text-[#245B78] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Map className="w-3.5 h-3.5" />
                        <span>Plot / Ambil dari Peta</span>
                      </button>
                      {!isBatchTab && (
                        <span className="hidden lg:inline text-[11px] text-[#556775]">
                          Klik peta untuk pilih titik
                        </span>
                      )}
                    </div>

                    {/* Flat Underline Tab Bar (Zero Boxy Pills) */}
                    <div
                      className="grid grid-cols-5 border-b border-[#DDE4EA]"
                      role="tablist"
                      aria-label="Sistem koordinat input"
                    >
                      {[
                        { id: 'GEO', label: 'WGS84' },
                        { id: 'DMS', label: 'DMS' },
                        { id: 'UTM', label: 'UTM' },
                        { id: 'TM3', label: 'TM-3°' },
                        { id: 'BATCH', label: 'Batch' },
                      ].map((item) => {
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                              const nextTab = item.id as CoordinateType;
                              setActiveTab(nextTab);
                              setErrors([]);
                              if (nextTab === 'BATCH') {
                                setShowBatchMap(false);
                              }
                            }}
                            className={`pb-2.5 text-xs font-sans transition-colors cursor-pointer whitespace-nowrap ${
                              isActive
                                ? 'font-semibold text-[#245B78] border-b-2 border-[#245B78]'
                                : 'font-medium text-[#556775] hover:text-[#142B3B] border-b-2 border-transparent'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Smart Paste Box (for single-point tabs) */}
                    {activeTab !== 'BATCH' && (
                      <div className="bg-[#F2F5F7] px-3 py-2 rounded-[4px] border border-[#DDE4EA]">
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="smartPasteField"
                            className="text-[11px] font-semibold text-[#142B3B]"
                          >
                            Smart Paste (Tempel Cepat WhatsApp / GPS / Excel)
                          </label>
                          {smartPasteFeedback && (
                            <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                              {smartPasteFeedback}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            id="smartPasteField"
                            type="text"
                            value={smartPasteText}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSmartPasteText(val);
                              applySmartCoordinatePair(val);
                            }}
                            onPaste={(e) => {
                              const pasted = e.clipboardData.getData('text');
                              if (pasted) {
                                e.preventDefault();
                                setSmartPasteText(pasted);
                                applySmartCoordinatePair(pasted);
                              }
                            }}
                            placeholder={
                              activeTab === 'UTM'
                                ? 'Tempel pasangan E, N (misal: 426365.12, 9128345.82)'
                                : activeTab === 'TM3'
                                ? 'Tempel pasangan X, Y (misal: 241285.50 1428510.40)'
                                : 'Tempel pasangan Lat, Lon (misal: -7.782921, 110.367085)'
                            }
                            className="flex-1 h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          {smartPasteText && (
                            <button
                              type="button"
                              onClick={() => {
                                setSmartPasteText('');
                                setSmartPasteFeedback(null);
                              }}
                              className="h-9 px-2.5 rounded-[4px] text-xs font-medium text-[#556775] hover:text-[#142B3B] hover:bg-white cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Validation Errors */}
                    {errors.length > 0 && (
                      <div
                        className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-[4px] px-3 py-2 space-y-1"
                        role="alert"
                      >
                        {errors.map((err, idx) => (
                          <p key={idx}>
                            <strong className="font-semibold">{err.field}:</strong> {err.message}
                          </p>
                        ))}
                      </div>
                    )}

                    {activeTab === 'BATCH' ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-[#556775] mb-1">
                            Sistem Proyeksi Input Batch
                          </label>
                          <div className="grid grid-cols-3 border-b border-[#DDE4EA]">
                            {[
                              { id: 'GEO', label: 'WGS84 (DD)' },
                              { id: 'UTM', label: 'UTM' },
                              { id: 'TM3', label: 'TM-3°' },
                            ].map((mode) => (
                              <button
                                key={mode.id}
                                type="button"
                                onClick={() => setBatchSourceType(mode.id as 'GEO' | 'UTM' | 'TM3')}
                                className={`pb-1.5 text-xs font-sans transition-colors cursor-pointer ${
                                  batchSourceType === mode.id
                                    ? 'font-semibold text-[#245B78] border-b-2 border-[#245B78]'
                                    : 'font-medium text-[#556775] hover:text-[#142B3B] border-b-2 border-transparent'
                                }`}
                              >
                                {mode.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="batchTextarea" className="text-xs font-medium text-[#556775]">
                              Daftar Koordinat (CSV / TXT)
                            </label>
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() => handleDownloadTemplateBatch('csv')}
                                className="text-[#245B78] hover:underline font-medium cursor-pointer"
                              >
                                Template CSV
                              </button>
                              <span className="text-slate-300">·</span>
                              <button
                                type="button"
                                onClick={() => document.getElementById('batch-file-input')?.click()}
                                className="text-[#245B78] hover:underline font-semibold cursor-pointer"
                              >
                                Unggah File
                              </button>
                              <input
                                id="batch-file-input"
                                type="file"
                                accept=".csv,.txt"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (evt) => {
                                      const text = evt.target?.result as string;
                                      if (text) {
                                        setBatchRawInput(text);
                                        const parsed = parseBatchCoordinates(text, batchSourceType);
                                        setBatchList(parsed);
                                      }
                                    };
                                    reader.readAsText(file);
                                  }
                                }}
                              />
                            </div>
                          </div>
                          <textarea
                            id="batchTextarea"
                            rows={4}
                            value={batchRawInput}
                            onChange={(e) => {
                              setBatchRawInput(e.target.value);
                              const parsed = parseBatchCoordinates(e.target.value, batchSourceType);
                              setBatchList(parsed);
                            }}
                            placeholder={
                              batchSourceType === 'GEO'
                                ? 'Titik_1,-7.782921,110.367085\nTitik_2,-7.785000,110.370000'
                                : batchSourceType === 'UTM'
                                ? 'Titik_A,430215.4,9139540.2,49,S'
                                : 'Titik_TM3,295634.16,639344.25,49.1'
                            }
                            className="w-full p-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B] focus:border-[#245B78] resize-none drawer-scroll"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleProcessBatch}
                            className="flex-1 h-10 px-3 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold uppercase tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Crosshair className="w-3.5 h-3.5" />
                            <span>Proses Batch</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleClearBatch}
                            disabled={batchList.length === 0 && !batchRawInput}
                            className="h-10 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 disabled:text-slate-400 disabled:cursor-not-allowed text-[#142B3B] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Bersihkan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleCalculate();
                        }}
                        className="space-y-3"
                        noValidate
                      >
                        {/* WGS84 (DD) */}
                        {activeTab === 'GEO' && (
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label htmlFor="inLat" className="block text-xs font-medium text-[#556775] mb-1">
                                Lintang (Lat)
                              </label>
                              <input
                                id="inLat"
                                type="text"
                                value={latInput}
                                onPaste={handleFirstInputPaste}
                                onChange={(e) => setLatInput(e.target.value.replace(',', '.'))}
                                placeholder="-7.782921"
                                className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B] focus:border-[#245B78]"
                              />
                            </div>
                            <div>
                              <label htmlFor="inLng" className="block text-xs font-medium text-[#556775] mb-1">
                                Bujur (Lon)
                              </label>
                              <input
                                id="inLng"
                                type="text"
                                value={lonInput}
                                onChange={(e) => setLonInput(e.target.value.replace(',', '.'))}
                                placeholder="110.367085"
                                className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B] focus:border-[#245B78]"
                              />
                            </div>
                          </div>
                        )}

                        {/* DMS */}
                        {activeTab === 'DMS' && (
                          <div className="space-y-2.5">
                            <div>
                              <span className="block text-xs font-medium text-[#556775] mb-1">
                                Lintang (D° M&apos; S&quot;)
                              </span>
                              <div className="grid grid-cols-4 gap-1.5">
                                <input
                                  type="number"
                                  aria-label="Derajat Lintang"
                                  placeholder="D"
                                  value={dmsLatD}
                                  onChange={(e) => setDmsLatD(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <input
                                  type="number"
                                  aria-label="Menit Lintang"
                                  placeholder="M"
                                  value={dmsLatM}
                                  onChange={(e) => setDmsLatM(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <input
                                  type="number"
                                  step="any"
                                  aria-label="Detik Lintang"
                                  placeholder="S"
                                  value={dmsLatS}
                                  onChange={(e) => setDmsLatS(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <select
                                  aria-label="Hemisfer Lintang"
                                  value={dmsLatDir}
                                  onChange={(e) => setDmsLatDir(e.target.value as 'N' | 'S')}
                                  className="h-10 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                >
                                  <option value="S">LS</option>
                                  <option value="N">LU</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <span className="block text-xs font-medium text-[#556775] mb-1">
                                Bujur (D° M&apos; S&quot;)
                              </span>
                              <div className="grid grid-cols-4 gap-1.5">
                                <input
                                  type="number"
                                  aria-label="Derajat Bujur"
                                  placeholder="D"
                                  value={dmsLonD}
                                  onChange={(e) => setDmsLonD(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <input
                                  type="number"
                                  aria-label="Menit Bujur"
                                  placeholder="M"
                                  value={dmsLonM}
                                  onChange={(e) => setDmsLonM(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <input
                                  type="number"
                                  step="any"
                                  aria-label="Detik Bujur"
                                  placeholder="S"
                                  value={dmsLonS}
                                  onChange={(e) => setDmsLonS(e.target.value)}
                                  className="h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                                <select
                                  aria-label="Hemisfer Bujur"
                                  value={dmsLonDir}
                                  onChange={(e) => setDmsLonDir(e.target.value as 'E' | 'W')}
                                  className="h-10 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                >
                                  <option value="E">BT</option>
                                  <option value="W">BB</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* UTM */}
                        {activeTab === 'UTM' && (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label htmlFor="inUtmZone" className="block text-xs font-medium text-[#556775] mb-1">
                                  Zona UTM
                                </label>
                                <select
                                  id="inUtmZone"
                                  value={utmZone}
                                  onChange={(e) => setUtmZone(parseInt(e.target.value, 10) || 49)}
                                  className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                >
                                  <option value={46}>46 (90°–96°)</option>
                                  <option value={47}>47 (96°–102°)</option>
                                  <option value={48}>48 (102°–108°)</option>
                                  <option value={49}>49 (108°–114°)</option>
                                  <option value={50}>50 (114°–120°)</option>
                                  <option value={51}>51 (120°–126°)</option>
                                  <option value={52}>52 (126°–132°)</option>
                                  <option value={53}>53 (132°–138°)</option>
                                  <option value={54}>54 (138°–144°)</option>
                                </select>
                              </div>
                              <div>
                                <label htmlFor="inUtmHemi" className="block text-xs font-medium text-[#556775] mb-1">
                                  Hemisfer
                                </label>
                                <select
                                  id="inUtmHemi"
                                  value={utmHemi}
                                  onChange={(e) => setUtmHemi(e.target.value as 'N' | 'S')}
                                  className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                >
                                  <option value="S">Selatan (S)</option>
                                  <option value="N">Utara (N)</option>
                                </select>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label htmlFor="inUtmE" className="block text-xs font-medium text-[#556775] mb-1">
                                  Easting (m)
                                </label>
                                <input
                                  id="inUtmE"
                                  type="text"
                                  value={utmX}
                                  onPaste={handleFirstInputPaste}
                                  onChange={(e) => setUtmX(e.target.value.replace(',', '.'))}
                                  className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                              </div>
                              <div>
                                <label htmlFor="inUtmN" className="block text-xs font-medium text-[#556775] mb-1">
                                  Northing (m)
                                </label>
                                <input
                                  id="inUtmN"
                                  type="text"
                                  value={utmY}
                                  onChange={(e) => setUtmY(e.target.value.replace(',', '.'))}
                                  className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* TM-3° */}
                        {activeTab === 'TM3' && (
                          <div className="space-y-2.5">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label htmlFor="inTm3Zone" className="block text-xs font-medium text-[#556775]">
                                  Zona TM-3°
                                </label>
                                <span className="font-mono text-[11px] text-[#168C86] font-medium">
                                  {tm3ZoneMode === 'AUTO' ? 'Otomatis dari bujur' : 'Dikunci manual'}
                                </span>
                              </div>
                              <select
                                id="inTm3Zone"
                                value={tm3Zone}
                                onChange={(e) => {
                                  setTm3Zone(e.target.value);
                                  setTm3ZoneMode('MANUAL');
                                }}
                                className="w-full h-10 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                              >
                                <option value="46.2">46.2 (CM 94.5° BT)</option>
                                <option value="47.1">47.1 (CM 97.5° BT)</option>
                                <option value="47.2">47.2 (CM 100.5° BT)</option>
                                <option value="48.1">48.1 (CM 103.5° BT)</option>
                                <option value="48.2">48.2 (CM 106.5° BT)</option>
                                <option value="49.1">49.1 (CM 109.5° BT)</option>
                                <option value="49.2">49.2 (CM 112.5° BT)</option>
                                <option value="50.1">50.1 (CM 115.5° BT)</option>
                                <option value="50.2">50.2 (CM 118.5° BT)</option>
                                <option value="51.1">51.1 (CM 121.5° BT)</option>
                                <option value="51.2">51.2 (CM 124.5° BT)</option>
                                <option value="52.1">52.1 (CM 127.5° BT)</option>
                                <option value="52.2">52.2 (CM 130.5° BT)</option>
                                <option value="53.1">53.1 (CM 133.5° BT)</option>
                                <option value="53.2">53.2 (CM 136.5° BT)</option>
                                <option value="54.1">54.1 (CM 139.5° BT)</option>
                              </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label htmlFor="inTm3X" className="block text-xs font-medium text-[#556775] mb-1">
                                  X / Easting (m)
                                </label>
                                <input
                                  id="inTm3X"
                                  type="text"
                                  value={tm3X}
                                  onPaste={handleFirstInputPaste}
                                  onChange={(e) => setTm3X(e.target.value.replace(',', '.'))}
                                  className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                              </div>
                              <div>
                                <label htmlFor="inTm3Y" className="block text-xs font-medium text-[#556775] mb-1">
                                  Y / Northing (m)
                                </label>
                                <input
                                  id="inTm3Y"
                                  type="text"
                                  value={tm3Y}
                                  onChange={(e) => setTm3Y(e.target.value.replace(',', '.'))}
                                  className="w-full h-10 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-sm text-[#142B3B]"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="submit"
                            className="flex-1 h-10 px-4 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold tracking-wide uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Crosshair className="w-3.5 h-3.5" />
                            <span>Hitung</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveCurrentPointToHistory}
                            className="h-10 px-3.5 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] hover:border-[#CBD6DE] hover:text-[#245B78] text-[#142B3B] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                            title="Simpan titik aktif ke riwayat"
                          >
                            <BookmarkPlus className="w-4 h-4" />
                            <span>Simpan</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* In 2-column desktop mode, 03 / Riwayat Titik sits directly in the left column below 01 / Input */}
                  {isConverterTwoColumnDesktop && (
                    <div className="py-4">
                      <div className="px-5 mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                            03 / Riwayat Titik
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#245B78]">
                            {history.length}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearAllHistory}
                          disabled={history.length === 0}
                          className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          Hapus Semua
                        </button>
                      </div>
                      <CoordinateHistory
                        historyList={history}
                        onSelectHistory={handleRestoreHistory}
                        onViewOnMap={handleViewHistoryItemOnMap}
                        onDeleteHistory={handleDeleteHistoryItem}
                        onClearAll={handleClearAllHistory}
                        embedded={true}
                      />
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN IN 2-COL MODE (OR MIDDLE IN 1-COL MODE): 02 / HASIL TRANSFORMASI / HASIL BATCH */}
                <div
                  className={
                    isConverterTwoColumnDesktop
                      ? isBatchTab
                        ? showBatchMap
                          ? 'lg:col-span-7 divide-y divide-[#DDE4EA] min-w-0'
                          : 'lg:col-span-8 divide-y divide-[#DDE4EA] min-w-0'
                        : 'lg:col-span-6 divide-y divide-[#DDE4EA] min-w-0'
                      : 'divide-y divide-[#DDE4EA] min-w-0'
                  }
                >
                  {activeTab === 'BATCH' ? (
                    <div className="py-4 flex flex-col min-w-0">
                      <div className="px-5 pb-3 border-b border-[#DDE4EA] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775] whitespace-nowrap">
                          02 / Hasil Batch ({batchList.length})
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={showBatchMap}
                            onClick={() => setShowBatchMap((prev) => !prev)}
                            className={`hidden lg:inline-flex h-9 px-2.5 rounded-[4px] border text-xs font-semibold transition-colors items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                              showBatchMap
                                ? 'border-[#245B78] bg-[#245B78] text-white hover:bg-[#142B3B]'
                                : 'border-slate-300 bg-white text-[#245B78] hover:bg-[#F2F5F7] hover:text-[#142B3B]'
                            }`}
                            title={showBatchMap ? 'Sembunyikan peta hasil batch' : 'Tampilkan seluruh titik batch di peta'}
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{showBatchMap ? 'Tutup Peta' : 'Tampilkan Peta'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewActiveOnMap()}
                            disabled={batchList.length === 0}
                            className="lg:hidden h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>Lihat di Peta</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCopyBatchToExcel}
                            disabled={batchList.length === 0}
                            className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {copiedField === 'batch_excel' ? 'Disalin' : 'Excel'}
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadCSV}
                            disabled={batchList.length === 0}
                            className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                          >
                            CSV
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadDXF('TM3')}
                            disabled={batchList.length === 0}
                            className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-xs font-semibold text-[#245B78] hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                          >
                            DXF
                          </button>
                        </div>
                      </div>

                      {batchList.length === 0 ? (
                        <div className="px-5 py-6 text-xs text-[#556775]">
                          Belum ada data batch. Tempel koordinat atau unggah file CSV/TXT di kolom kiri untuk menampilkan tabel hasil konversi.
                        </div>
                      ) : (
                        <div className="w-full overflow-x-auto max-h-[calc(100vh-220px)] overflow-y-auto drawer-scroll">
                          <table className="w-full min-w-[720px] border-collapse text-left">
                            <thead className="sticky top-0 z-10 bg-[#F2F5F7] border-b border-[#DDE4EA]">
                              <tr className="text-[11px] font-sans font-semibold text-[#556775]">
                                <th scope="col" className="py-2.5 pl-5 pr-3 whitespace-nowrap">
                                  Nama / Titik
                                </th>
                                <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                                  Input
                                </th>
                                <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                                  TM-3° (Zona / X / Y)
                                </th>
                                <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                                  UTM (Zona / E / N)
                                </th>
                                <th scope="col" className="py-2.5 px-3 whitespace-nowrap">
                                  WGS84 (Lat / Lon)
                                </th>
                                <th scope="col" className="py-2.5 pl-2 pr-4 w-12 text-right">
                                  <span className="sr-only">Aksi</span>
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#DDE4EA] text-xs">
                              {batchList.map((item) => (
                                <tr
                                  key={item.id}
                                  onClick={() => {
                                    if (item.isValid && item.lat !== null && item.lon !== null) {
                                      setActiveMapCoord({ lat: item.lat, lon: item.lon });
                                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                        setMobileView('MAP');
                                      }
                                    }
                                  }}
                                  className="hover:bg-[#F2F5F7]/70 cursor-pointer transition-colors align-top"
                                >
                                  <td className="py-2.5 pl-5 pr-3 font-sans font-semibold text-[#142B3B] whitespace-nowrap">
                                    {item.name}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#556775] max-w-[180px] break-words">
                                    {item.inputRaw}
                                  </td>
                                  {item.isValid ? (
                                    <>
                                      <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                                        <span className="text-[11px] font-semibold text-[#168C86] mr-1.5">
                                          {item.tm3Zone}
                                        </span>
                                        <div>
                                          <span className="text-[#556775]">X</span> {item.tm3X?.toFixed(4)}
                                        </div>
                                        <div>
                                          <span className="text-[#556775]">Y</span> {item.tm3Y?.toFixed(4)}
                                        </div>
                                      </td>
                                      <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                                        <span className="text-[11px] font-semibold text-[#168C86] mr-1.5">
                                          {item.utmZone}
                                          {item.utmHemi}
                                        </span>
                                        <div>
                                          <span className="text-[#556775]">E</span> {item.utmX?.toFixed(4)}
                                        </div>
                                        <div>
                                          <span className="text-[#556775]">N</span> {item.utmY?.toFixed(4)}
                                        </div>
                                      </td>
                                      <td className="py-2.5 px-3 font-mono text-xs text-[#142B3B] tabular-nums whitespace-nowrap">
                                        <div>{item.lat?.toFixed(4)}</div>
                                        <div>{item.lon?.toFixed(4)}</div>
                                      </td>
                                    </>
                                  ) : (
                                    <td colSpan={3} className="py-2.5 px-3 text-xs text-red-700 font-medium">
                                      {item.error}
                                    </td>
                                  )}
                                  <td className="py-1.5 pl-2 pr-4 text-right align-middle">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setBatchList((prev) => prev.filter((b) => b.id !== item.id));
                                      }}
                                      aria-label={`Hapus titik batch ${item.name}`}
                                      className="w-9 h-9 rounded-[4px] text-[#556775] hover:text-red-700 hover:bg-red-50 inline-flex items-center justify-center shrink-0 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-4">
                      <div className="px-5 mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                          02 / Hasil Transformasi
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewActiveOnMap(results.geo)}
                            className="lg:hidden h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-xs font-semibold text-[#245B78] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            title="Tampilkan titik hasil konversi di peta"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Lihat di Peta</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopyAllResults}
                            className="h-9 px-2.5 rounded-[4px] text-xs font-semibold text-[#245B78] hover:text-[#142B3B] flex items-center gap-1 hover:bg-[#F2F5F7] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {copiedField === 'all_results' ? (
                              <Check className="w-3.5 h-3.5 text-[#168C86]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedField === 'all_results' ? 'Tersalin' : 'Salin Semua'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Copy Delimiter Format Selector: CAD (Comma) vs Excel (Tab) */}
                      <div className="px-5 pb-3 flex items-center justify-between gap-2 border-b border-[#DDE4EA]">
                        <span className="text-xs text-[#556775]">Format Salin Angka:</span>
                        <div
                          className="inline-flex bg-[#F2F5F7] p-0.5 rounded-[4px] border border-[#DDE4EA]"
                          role="group"
                          aria-label="Format pemisah salin koordinat"
                        >
                          <button
                            type="button"
                            aria-pressed={copyFormatMode === 'COMMA'}
                            onClick={() => setCopyFormatMode('COMMA')}
                            className={`px-2.5 py-1 rounded-[3px] text-xs font-sans transition-colors cursor-pointer whitespace-nowrap ${
                              copyFormatMode === 'COMMA'
                                ? 'bg-white text-[#142B3B] font-semibold shadow-2xs'
                                : 'text-[#556775] hover:text-[#142B3B] font-medium'
                            }`}
                            title="Format X, Y dengan pemisah koma (cocok untuk AutoCAD / CSV)"
                          >
                            Koma (CAD)
                          </button>
                          <button
                            type="button"
                            aria-pressed={copyFormatMode === 'TAB'}
                            onClick={() => setCopyFormatMode('TAB')}
                            className={`px-2.5 py-1 rounded-[3px] text-xs font-sans transition-colors cursor-pointer whitespace-nowrap ${
                              copyFormatMode === 'TAB'
                                ? 'bg-white text-[#142B3B] font-semibold shadow-2xs'
                                : 'text-[#556775] hover:text-[#142B3B] font-medium'
                            }`}
                            title="Format X [Tab] Y agar langsung terpisah 2 kolom saat ditempel di Excel / Sheets"
                          >
                            Tab (Excel)
                          </button>
                        </div>
                      </div>

                      {/* Flat Ledger Rows (Un-highlighted TM-3° row without BPN label) */}
                      <div className="divide-y divide-[#DDE4EA]">
                        {/* TM-3° Row — 16px semibold, flat without highlight & without BPN */}
                        <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                              <span className="text-xs font-semibold text-[#142B3B]">
                                TM-3°
                              </span>
                              <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                                Zona {results.tm3.zone}
                              </span>
                              <span className="text-[11px] text-[#556775]">
                                · {tm3ZoneMode === 'AUTO' ? 'Otomatis dari bujur' : 'Dikunci manual'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-base font-semibold text-[#142B3B] tabular-nums leading-snug">
                              <span className="whitespace-nowrap">
                                <span className="text-[#556775] font-medium">X</span> {results.tm3.x.toFixed(4)} m
                              </span>
                              <span className="whitespace-nowrap">
                                <span className="text-[#556775] font-medium">Y</span> {results.tm3.y.toFixed(4)} m
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                formatCoordinatePairForCopy(
                                  results.tm3.x.toFixed(4),
                                  results.tm3.y.toFixed(4)
                                ),
                                'tm3_row'
                              )
                            }
                            className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                            aria-label="Salin koordinat TM-3"
                            title={
                              copyFormatMode === 'TAB'
                                ? 'Salin X [Tab] Y untuk 2 kolom Excel'
                                : 'Salin X, Y untuk AutoCAD / CSV'
                            }
                          >
                            {copiedField === 'tm3_row' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#168C86]" />
                                <span className="text-[11px] font-semibold text-[#168C86]">
                                  {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                                </span>
                              </>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* UTM Row — 15px medium */}
                        <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-semibold text-[#142B3B]">UTM</span>
                              <span className="font-mono text-[11px] font-semibold text-[#168C86]">
                                {results.utm.zone}
                                {results.utm.hemi}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[15px] font-medium text-[#142B3B] tabular-nums leading-snug">
                              <span className="whitespace-nowrap">
                                <span className="text-[#556775]">E</span> {results.utm.x.toFixed(4)} m
                              </span>
                              <span className="whitespace-nowrap">
                                <span className="text-[#556775]">N</span> {results.utm.y.toFixed(4)} m
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                formatCoordinatePairForCopy(
                                  results.utm.x.toFixed(4),
                                  results.utm.y.toFixed(4)
                                ),
                                'utm_row'
                              )
                            }
                            className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                            aria-label="Salin koordinat UTM"
                            title={
                              copyFormatMode === 'TAB'
                                ? 'Salin E [Tab] N untuk 2 kolom Excel'
                                : 'Salin E, N untuk AutoCAD / CSV'
                            }
                          >
                            {copiedField === 'utm_row' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#168C86]" />
                                <span className="text-[11px] font-semibold text-[#168C86]">
                                  {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                                </span>
                              </>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* WGS84 Desimal Row — 15px medium, 4 decimals */}
                        <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#142B3B] mb-1">
                              WGS84 Desimal
                            </span>
                            <p className="font-mono text-[15px] font-medium text-[#142B3B] tabular-nums leading-snug break-words">
                              {results.geo.lat.toFixed(4)}, {results.geo.lon.toFixed(4)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                formatCoordinatePairForCopy(
                                  results.geo.lat.toFixed(4),
                                  results.geo.lon.toFixed(4)
                                ),
                                'wgs84_row'
                              )
                            }
                            className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                            aria-label="Salin koordinat WGS84"
                          >
                            {copiedField === 'wgs84_row' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#168C86]" />
                                <span className="text-[11px] font-semibold text-[#168C86]">
                                  {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                                </span>
                              </>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Geografis DMS Row — 15px medium */}
                        <div className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#142B3B] mb-1">
                              Geografis DMS
                            </span>
                            <p className="font-mono text-[15px] font-medium text-[#142B3B] tabular-nums leading-snug break-words">
                              {getDmsString(results.geo.lat, true)}, {getDmsString(results.geo.lon, false)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                formatCoordinatePairForCopy(
                                  getDmsString(results.geo.lat, true),
                                  getDmsString(results.geo.lon, false)
                                ),
                                'dms_row'
                              )
                            }
                            className="shrink-0 h-10 px-2.5 rounded-[4px] hover:bg-[#F2F5F7] text-[#556775] hover:text-[#245B78] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
                            aria-label="Salin koordinat DMS"
                          >
                            {copiedField === 'dms_row' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#168C86]" />
                                <span className="text-[11px] font-semibold text-[#168C86]">
                                  {copyFormatMode === 'TAB' ? 'Excel' : 'CAD'}
                                </span>
                              </>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* In 1-column mode (when map is open on desktop, or on mobile < lg), 03 / Riwayat Titik renders at the bottom */}
                  <div className={isConverterTwoColumnDesktop ? 'lg:hidden py-4' : 'py-4'}>
                    <div className="px-5 mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#556775]">
                          03 / Riwayat Titik
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#245B78]">
                          {history.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearAllHistory}
                        disabled={history.length === 0}
                        className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        Hapus Semua
                      </button>
                    </div>
                    <CoordinateHistory
                      historyList={history}
                      onSelectHistory={handleRestoreHistory}
                      onViewOnMap={handleViewHistoryItemOnMap}
                      onDeleteHistory={handleDeleteHistoryItem}
                      onClearAll={handleClearAllHistory}
                      embedded={true}
                    />
                  </div>
                </div>
              </section>
            ) : (
              /* ============================================================= */
              /* MODE 2: HITUNG LUAS BIDANG                                    */
              /* ============================================================= */
              <section
                role="tabpanel"
                aria-label="Panel Hitung Luas Bidang"
                className="divide-y divide-[#DDE4EA]"
              >
                {/* 01 / PENGUKURAN BIDANG (Flat Strip, Zero Cards) */}
                <div className="px-5 py-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#647786]">
                      01 / Pengukuran Bidang
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        draftVertices.length > 0 ? 'text-[#245B78]' : 'text-[#647786]'
                      }`}
                    >
                      {isDrafting
                        ? draftVertices.length > 0
                          ? 'Draft Aktif'
                          : 'Siap Digitasi'
                        : 'Mode Pratinjau'}
                    </span>
                  </div>

                  {/* Flat Teal-Accented Readout Strip (#F2F5F7 + border-l-[3px] #168C86) */}
                  <div className="border-l-[3px] border-[#168C86] bg-[#F2F5F7] px-3.5 py-3 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="block font-mono text-[10px] uppercase text-[#647786]">
                          Luas Bidang
                        </span>
                        <span className="font-mono text-xl font-bold text-[#245B78]">
                          {activeParcelArea.luasSqm.toLocaleString('id-ID', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                        <span className="font-mono text-xs text-[#647786] ml-1">m²</span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#142B3B]">
                        {activeParcelArea.luasHa.toFixed(4)} Ha
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#CBD6DE]/60">
                      <div>
                        <span className="block font-mono text-[10px] uppercase text-[#647786]">
                          Keliling
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#142B3B]">
                          {activeParcelPerimeter.toLocaleString('id-ID', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                        <span className="font-mono text-xs text-[#647786] ml-1">m</span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] uppercase text-[#647786]">
                          Titik Batas
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#142B3B]">
                          {activeParcelCoords.length}
                        </span>
                        <span className="font-mono text-xs text-[#647786] ml-1">titik</span>
                      </div>
                    </div>
                  </div>

                  {/* Snapping & Dimensions Toggles */}
                  <div className="flex items-center justify-between gap-3 py-1 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-[#142B3B] font-medium">
                      <input
                        type="checkbox"
                        checked={isSnapEnabled}
                        onChange={(e) => setIsSnapEnabled(e.target.checked)}
                        className="rounded-[3px] accent-[#245B78]"
                      />
                      <span>Snap Titik</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-[#142B3B] font-medium">
                      <input
                        type="checkbox"
                        checked={isShowDimensions}
                        onChange={(e) => setIsShowDimensions(e.target.checked)}
                        className="rounded-[3px] accent-[#245B78]"
                      />
                      <span>Dimensi Sisi</span>
                    </label>
                  </div>

                  <div>
                    <label
                      htmlFor="inParcelName"
                      className="block text-xs font-medium text-[#647786] mb-1"
                    >
                      Label Bidang (Opsional)
                    </label>
                    <input
                      id="inParcelName"
                      type="text"
                      value={draftNama}
                      onChange={(e) => setDraftNama(e.target.value)}
                      placeholder="Contoh: Persil 04 — Gowongan"
                      className="w-full h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white text-sm text-[#142B3B] focus:border-[#245B78]"
                    />
                  </div>

                  {/* Digitization Primary Controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={isDrafting}
                      onClick={() => {
                        setIsDrafting(!isDrafting);
                        if (!isDrafting && !draftNama) {
                          setDraftNama(`Bidang ${polygons.length + 1}`);
                        }
                      }}
                      className={`h-10 px-3 rounded-[4px] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        isDrafting
                          ? 'bg-[#245B78] hover:bg-[#142B3B] text-white'
                          : 'border border-[#245B78] bg-white hover:bg-[#F2F5F7] text-[#245B78]'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isDrafting ? 'Digitasi: Aktif' : '+ Mulai Digitasi'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (draftVertices.length > 0) {
                          setDraftVertices((prev) => prev.slice(0, -1));
                        }
                      }}
                      disabled={draftVertices.length === 0}
                      className="h-10 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed text-[#142B3B] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Undo className="w-4 h-4" />
                      <span>Undo Titik</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (draftVertices.length < 3) return;
                        const areaResult = calculateArea(draftVertices);
                        const newPoly: BidangTanah = {
                          id: `poly-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                          nama: draftNama.trim() || `Bidang ${polygons.length + 1}`,
                          coordinates: draftVertices,
                          luasSqm: areaResult.luasSqm,
                          luasHa: areaResult.luasHa,
                          warna: '#245B78',
                        };
                        setPolygons((prev) => [newPoly, ...prev]);
                        setSelectedPolygonId(newPoly.id);
                        setDraftVertices([]);
                        setDraftNama(`Bidang ${polygons.length + 2}`);
                      }}
                      disabled={draftVertices.length < 3}
                      className="h-10 px-3 rounded-[4px] bg-[#142B3B] hover:bg-[#245B78] disabled:bg-[#F2F5F7] disabled:text-[#647786] disabled:border disabled:border-[#DDE4EA] disabled:cursor-not-allowed text-white font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Simpan Bidang</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (draftVertices.length === 0) return;
                        setDraftVertices([]);
                      }}
                      disabled={draftVertices.length === 0}
                      className="h-10 px-3 rounded-[4px] border border-red-200 bg-white hover:bg-red-50 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed text-red-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>Batalkan Digitasi</span>
                    </button>
                  </div>

                  {/* Manual Coordinate Entry & Import TXT/CSV for Parcel Vertices */}
                  <div className="pt-3 border-t border-[#DDE4EA] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#142B3B]">
                        Tambah Titik Manual / Import
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleDownloadTemplateLuas('csv')}
                          className="text-[#245B78] hover:underline font-medium cursor-pointer"
                        >
                          Template CSV
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => handleDownloadTemplateLuas('txt')}
                          className="text-[#245B78] hover:underline font-medium cursor-pointer"
                        >
                          TXT
                        </button>
                      </div>
                    </div>

                    {/* Flat Underline Coordinate System Selector for Manual Vertex Entry */}
                    <div className="grid grid-cols-4 border-b border-[#DDE4EA]">
                      {[
                        { id: 'DD', label: 'WGS84' },
                        { id: 'DMS', label: 'DMS' },
                        { id: 'UTM', label: 'UTM' },
                        { id: 'TM3', label: 'TM-3°' },
                      ].map((sys) => (
                        <button
                          key={sys.id}
                          type="button"
                          onClick={() =>
                            setLuasCoordSystem(sys.id as 'DD' | 'DMS' | 'UTM' | 'TM3')
                          }
                          className={`pb-1.5 text-xs font-sans transition-colors cursor-pointer ${
                            luasCoordSystem === sys.id
                              ? 'font-semibold text-[#245B78] border-b-2 border-[#245B78]'
                              : 'font-medium text-[#647786] hover:text-[#142B3B] border-b-2 border-transparent'
                          }`}
                        >
                          {sys.label}
                        </button>
                      ))}
                    </div>

                    {luasCoordSystem === 'DD' && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          aria-label="Lintang Titik Baru"
                          value={manualLat}
                          onChange={(e) => setManualLat(e.target.value.replace(',', '.'))}
                          placeholder="Lat: -7.7829"
                          className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <input
                          type="text"
                          aria-label="Bujur Titik Baru"
                          value={manualLon}
                          onChange={(e) => setManualLon(e.target.value.replace(',', '.'))}
                          placeholder="Lon: 110.3671"
                          className="h-9 px-2.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                      </div>
                    )}

                    {luasCoordSystem === 'DMS' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-4 gap-1.5">
                          <input
                            type="number"
                            placeholder="Lat D"
                            value={manualDmsLatDeg}
                            onChange={(e) => setManualDmsLatDeg(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <input
                            type="number"
                            placeholder="M"
                            value={manualDmsLatMin}
                            onChange={(e) => setManualDmsLatMin(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="S"
                            value={manualDmsLatSec}
                            onChange={(e) => setManualDmsLatSec(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <select
                            value={manualDmsLatDir}
                            onChange={(e) => setManualDmsLatDir(e.target.value as 'LU' | 'LS')}
                            className="h-8 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          >
                            <option value="LS">LS</option>
                            <option value="LU">LU</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          <input
                            type="number"
                            placeholder="Lon D"
                            value={manualDmsLonDeg}
                            onChange={(e) => setManualDmsLonDeg(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <input
                            type="number"
                            placeholder="M"
                            value={manualDmsLonMin}
                            onChange={(e) => setManualDmsLonMin(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="S"
                            value={manualDmsLonSec}
                            onChange={(e) => setManualDmsLonSec(e.target.value)}
                            className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          />
                          <select
                            value={manualDmsLonDir}
                            onChange={(e) => setManualDmsLonDir(e.target.value as 'BT' | 'BB')}
                            className="h-8 px-1.5 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                          >
                            <option value="BT">BT</option>
                            <option value="BB">BB</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {luasCoordSystem === 'UTM' && (
                      <div className="grid grid-cols-4 gap-1.5">
                        <input
                          type="text"
                          placeholder="Easting"
                          value={manualUtmX}
                          onChange={(e) => setManualUtmX(e.target.value.replace(',', '.'))}
                          className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <input
                          type="text"
                          placeholder="Northing"
                          value={manualUtmY}
                          onChange={(e) => setManualUtmY(e.target.value.replace(',', '.'))}
                          className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <input
                          type="number"
                          placeholder="Zona"
                          value={manualUtmZone}
                          onChange={(e) => setManualUtmZone(e.target.value)}
                          className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <select
                          value={manualUtmHemi}
                          onChange={(e) => setManualUtmHemi(e.target.value as 'N' | 'S')}
                          className="col-span-2 h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        >
                          <option value="S">Selatan (S)</option>
                          <option value="N">Utara (N)</option>
                        </select>
                      </div>
                    )}

                    {luasCoordSystem === 'TM3' && (
                      <div className="grid grid-cols-3 gap-1.5">
                        <input
                          type="text"
                          placeholder="X (Easting)"
                          value={manualTm3X}
                          onChange={(e) => setManualTm3X(e.target.value.replace(',', '.'))}
                          className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <input
                          type="text"
                          placeholder="Y (Northing)"
                          value={manualTm3Y}
                          onChange={(e) => setManualTm3Y(e.target.value.replace(',', '.'))}
                          className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                        <input
                          type="text"
                          placeholder="Zona (49.1)"
                          value={manualTm3Zone}
                          onChange={(e) => setManualTm3Zone(e.target.value)}
                          className="h-8 px-2 rounded-[4px] border border-slate-300 bg-white font-mono text-xs text-[#142B3B]"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleTambahTitikManual}
                        className="h-9 px-3 rounded-[4px] border border-[#245B78] bg-white hover:bg-[#F2F5F7] text-[#245B78] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Tambah Titik</span>
                      </button>

                      <label className="h-9 px-3 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-[#142B3B] font-sans text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                        <UploadCloud className="w-3.5 h-3.5 text-[#245B78]" />
                        <span>Import TXT/CSV</span>
                        <input
                          type="file"
                          accept=".txt,.csv"
                          className="hidden"
                          onChange={handleImportLuasBatch}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* 02 / TITIK BATAS (Flat List) */}
                <div className="py-4">
                  <div className="px-5 mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#647786]">
                      02 / Titik Batas
                    </span>
                    <span className="font-mono text-xs text-[#647786]">
                      {activeParcelCoords.length} titik
                    </span>
                  </div>
                  <div className="divide-y divide-[#DDE4EA] max-h-48 overflow-y-auto drawer-scroll">
                    {activeParcelCoords.length === 0 ? (
                      <div className="px-5 py-4 text-xs text-[#647786]">
                        Belum ada titik batas. Klik pada peta, gunakan tombol{' '}
                        <strong className="font-semibold text-[#142B3B]">+ Tambah Titik</strong>, atau{' '}
                        <strong className="font-semibold text-[#142B3B]">Import TXT/CSV</strong>.
                      </div>
                    ) : (
                      activeParcelCoords.map((p, idx) => (
                        <div
                          key={idx}
                          className="px-5 py-2 flex items-center justify-between gap-2 hover:bg-[#F2F5F7]/70"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-xs font-semibold text-[#245B78] shrink-0">
                              P{idx + 1}
                            </span>
                            <div className="font-mono text-xs text-[#142B3B] truncate">
                              {p.lat.toFixed(6)}, {p.lon.toFixed(6)}
                            </div>
                          </div>
                          {isDrafting && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftVertices((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="w-8 h-8 rounded-[4px] text-[#647786] hover:text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0 cursor-pointer"
                              aria-label={`Hapus titik batas P${idx + 1}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* 03 / BIDANG TERSIMPAN (Flat List) */}
                <div className="py-4">
                  <div className="px-5 mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#647786]">
                      03 / Bidang Tersimpan
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#245B78]">
                      {polygons.length}
                    </span>
                  </div>
                  <div className="divide-y divide-[#DDE4EA] max-h-56 overflow-y-auto drawer-scroll">
                    {polygons.length === 0 ? (
                      <div className="px-5 py-4 text-xs text-[#647786] leading-relaxed">
                        Belum ada bidang tersimpan. Klik peta atau gunakan{' '}
                        <strong className="font-semibold text-[#142B3B]">+ Tambah Titik</strong> /{' '}
                        <strong className="font-semibold text-[#142B3B]">Import TXT/CSV</strong>{' '}
                        minimal 3 titik, lalu tekan{' '}
                        <strong className="font-semibold text-[#142B3B]">Simpan Bidang</strong>.
                      </div>
                    ) : (
                      polygons.map((parcel) => (
                        <div
                          key={parcel.id}
                          className={`px-5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                            selectedPolygonId === parcel.id
                              ? 'bg-[#F2F5F7] border-l-[3px] border-[#245B78]'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#142B3B] truncate">
                              {parcel.nama}
                            </p>
                            <p className="font-mono text-[11px] text-[#647786]">
                              {parcel.luasSqm.toLocaleString('id-ID', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}{' '}
                              m² ({parcel.luasHa.toFixed(4)} Ha) · {parcel.coordinates.length} titik
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPolygonId(parcel.id);
                                setDraftVertices(parcel.coordinates);
                                setDraftNama(parcel.nama);
                                if (parcel.coordinates.length > 0) {
                                  let latSum = 0;
                                  let lonSum = 0;
                                  parcel.coordinates.forEach((c) => {
                                    latSum += c.lat;
                                    lonSum += c.lon;
                                  });
                                  setActiveMapCoord({
                                    lat: latSum / parcel.coordinates.length,
                                    lon: lonSum / parcel.coordinates.length,
                                  });
                                }
                              }}
                              className="w-9 h-9 rounded-[4px] text-[#245B78] hover:bg-[#F2F5F7] flex items-center justify-center cursor-pointer"
                              aria-label={`Muat bidang ${parcel.nama} ke peta`}
                              title="Tampilkan di peta"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => exportPolygonToPDF(parcel)}
                              className="w-9 h-9 rounded-[4px] text-[#168C86] hover:bg-[#EBF6F5] flex items-center justify-center cursor-pointer"
                              aria-label={`Ekspor laporan PDF bidang ${parcel.nama}`}
                              title="Export Laporan PDF"
                            >
                              <FileDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPolygons((prev) => prev.filter((p) => p.id !== parcel.id));
                                if (selectedPolygonId === parcel.id) {
                                  setSelectedPolygonId(null);
                                }
                              }}
                              className="w-9 h-9 rounded-[4px] text-[#647786] hover:text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                              aria-label={`Hapus bidang ${parcel.nama}`}
                              title="Hapus bidang"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Flat Technical Footer */}
          <Footer />
        </aside>

        {/* LAZY-MOUNTED FULL-HEIGHT MAP WORKSPACE */}
        {shouldMountMap && (
          <main
            className={`relative flex-1 h-full overflow-hidden isolate bg-[#F2F5F7] ${
              mobileView === 'MAP'
                ? 'flex'
                : isDesktopMapVisible
                ? 'hidden lg:flex'
                : 'hidden'
            }`}
          >
            {/* Mobile Back Button when viewing full-screen map */}
            {mobileView === 'MAP' && (
              <div className="lg:hidden absolute top-3 left-3 z-30">
                <button
                  type="button"
                  onClick={() => setMobileView(currentAppTab)}
                  className="h-10 px-3 rounded-[4px] bg-white border border-slate-300 shadow-sm text-xs font-semibold text-[#142B3B] hover:text-[#245B78] flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>
                    Kembali ke {currentAppTab === 'CONVERTER' ? 'Konversi' : 'Hitung Luas'}
                  </span>
                </button>
              </div>
            )}

            <MapComponent
              key={`${currentAppTab}-${mobileView}-${isInspectorOpen}-${isBatchTab ? `batch-${showBatchMap}` : 'single-map'}`}
              activeCoord={activeMapCoord}
              onMapClick={handleMapClick}
              batchCoords={isBatchTab ? batchList : []}
              appTab={currentAppTab}
              onSelectBatchItem={(id) => {
                const item = batchList.find((b) => b.id === id);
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
              userLocation={userGpsLocation}
              isLocatingUser={isLocatingUser}
              onLocateUser={handleDetectUserLocation}
              onSelectPolygon={(id) => {
                setSelectedPolygonId(id);
                const poly = polygons.find((p) => p.id === id);
                if (poly) {
                  const validCoords = poly.coordinates.filter(
                    (c) =>
                      c &&
                      typeof c.lat === 'number' &&
                      typeof c.lon === 'number' &&
                      !isNaN(c.lat) &&
                      !isNaN(c.lon) &&
                      isFinite(c.lat) &&
                      isFinite(c.lon)
                  );
                  if (validCoords.length > 0) {
                    let latSum = 0;
                    let lonSum = 0;
                    validCoords.forEach((c) => {
                      latSum += c.lat;
                      lonSum += c.lon;
                    });
                    setActiveMapCoord({
                      lat: latSum / validCoords.length,
                      lon: lonSum / validCoords.length,
                    });
                  }
                }
              }}
            />
          </main>
        )}
      </div>

      {/* 3. MOBILE BOTTOM WHITE NAVIGATION (< lg ONLY) */}
      <MobileBottomNav
        currentTab={currentAppTab}
        onTabChange={handleTabChange}
        mobileView={mobileView}
        onMobileViewChange={setMobileView}
      />

      {/* 4. ACCESSIBLE EXPORT PDF MODAL */}
      {exportPdfSettings.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exportModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setExportPdfSettings((prev) => ({ ...prev, isOpen: false }));
            }
          }}
        >
          <div className="bg-white border border-[#DDE4EA] rounded-[6px] shadow-xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden text-[#142B3B]">
            <div className="px-5 py-3.5 border-b border-[#DDE4EA] flex justify-between items-center bg-white">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#245B78] font-semibold">
                  Laporan Pengukuran Bidang
                </p>
                <h2 id="exportModalTitle" className="font-sans text-base font-bold text-[#142B3B]">
                  Ekspor Peta &amp; Koordinat (PDF)
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog ekspor PDF"
                onClick={() => setExportPdfSettings((prev) => ({ ...prev, isOpen: false }))}
                className="w-10 h-10 rounded-[4px] text-[#556775] hover:bg-[#F2F5F7] hover:text-[#245B78] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
              <div className="w-full lg:w-72 p-5 space-y-4 border-b lg:border-b-0 lg:border-r border-[#DDE4EA] overflow-y-auto drawer-scroll shrink-0 bg-white">
                <div>
                  <label htmlFor="exportBasemapSelect" className="block text-xs font-medium text-[#647786] mb-1">
                    Peta Dasar (Basemap)
                  </label>
                  <select
                    id="exportBasemapSelect"
                    value={exportPdfSettings.basemap}
                    onChange={(e) =>
                      setExportPdfSettings((prev) => ({ ...prev, basemap: e.target.value }))
                    }
                    className="w-full h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-[4px] text-[#142B3B]"
                  >
                    <option value="none">Tanpa Basemap</option>
                    <option value="satellite">Citra Satelit</option>
                    <option value="streets">Peta Jalan (OSM)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="exportCrsSelect" className="block text-xs font-medium text-[#647786] mb-1">
                    Sistem Koordinat Tabel
                  </label>
                  <select
                    id="exportCrsSelect"
                    value={exportPdfSettings.coordinateSystem}
                    onChange={(e) =>
                      setExportPdfSettings((prev) => ({
                        ...prev,
                        coordinateSystem: e.target.value,
                      }))
                    }
                    className="w-full h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-[4px] text-[#142B3B]"
                  >
                    <option value="utm">UTM (Universal Transverse Mercator)</option>
                    <option value="tm3">
                      TM-3° (Zona{' '}
                      {exportPdfSettings.polygon &&
                      exportPdfSettings.polygon.coordinates.length > 0
                        ? convertFromGeo(
                            exportPdfSettings.polygon.coordinates[0].lat,
                            exportPdfSettings.polygon.coordinates[0].lon
                          ).tm3.zone
                        : ''}
                      )
                    </option>
                    <option value="wgs84">Geografis (WGS84)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-[#DDE4EA] flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmExportPDF}
                    className="w-full h-10 px-4 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] text-white font-sans text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Unduh Laporan PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportPdfSettings((prev) => ({ ...prev, isOpen: false }))}
                    className="w-full h-9 px-4 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] text-[#142B3B] font-sans text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-[#F2F5F7] overflow-hidden relative min-h-[360px]">
                {previewHtml ? (
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full h-full border-0 bg-white"
                    title="Pratinjau Laporan PDF"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#647786]">
                    <RefreshCw className="w-6 h-6 animate-spin mb-2 text-[#245B78]" />
                    <span className="text-xs font-medium">Memuat pratinjau laporan...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. UNIFIED ACCESSIBLE SUPPORT MODAL */}
      <SupportModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </div>
  );
}


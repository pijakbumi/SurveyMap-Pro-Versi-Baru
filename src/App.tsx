import React, { useState, useEffect, useRef } from 'react';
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
import ConvertPanel from './components/ConvertPanel';
import BatchPanel from './components/BatchPanel';
import AreaPanel from './components/AreaPanel';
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
  AlertCircle,
  CheckCircle2,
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
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    id: number;
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string, type: 'success' | 'warning' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);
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
      if (draftVertices.length === 0) {
        setIsDrafting(false);
      }
    } else {
      if (activeTab === 'BIDANG') {
        setActiveTab('GEO');
      }
    }
  };

  const [profileName, setProfileName] = useState<string>('');
  const [officeName, setOfficeName] = useState<string>('');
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
  const [latInput, setLatInput] = useState<string>('');
  const [lonInput, setLonInput] = useState<string>('');

  // 2. Geografis DMS Inputs (LU/LS and BT/BB)
  const [dmsLatD, setDmsLatD] = useState<string>('');
  const [dmsLatM, setDmsLatM] = useState<string>('');
  const [dmsLatS, setDmsLatS] = useState<string>('');
  const [dmsLatDir, setDmsLatDir] = useState<'N' | 'S'>('S');

  const [dmsLonD, setDmsLonD] = useState<string>('');
  const [dmsLonM, setDmsLonM] = useState<string>('');
  const [dmsLonS, setDmsLonS] = useState<string>('');
  const [dmsLonDir, setDmsLonDir] = useState<'E' | 'W'>('E');

  // 3. UTM Inputs
  const [utmX, setUtmX] = useState<string>('');
  const [utmY, setUtmY] = useState<string>('');
  const [utmZone, setUtmZone] = useState<number>(49);
  const [utmHemi, setUtmHemi] = useState<'N' | 'S'>('S');

  // 4. TM-3 Inputs
  const [tm3X, setTm3X] = useState<string>('');
  const [tm3Y, setTm3Y] = useState<string>('');
  const [tm3Zone, setTm3Zone] = useState<string>('49.1');

  // Converted outputs (null until GPS fix or user input)
  const [results, setResults] = useState<{
    geo: GeographicCoord;
    utm: UtmCoord;
    tm3: Tm3Coord;
  } | null>(null);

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
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const [previewContainerWidth, setPreviewContainerWidth] = useState<number>(852);
  const [previewDocHeight, setPreviewDocHeight] = useState<number>(2360);

  useEffect(() => {
    if (!exportPdfSettings.isOpen) return;
    const el = previewContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) setPreviewContainerWidth(nextWidth);
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) {
        setPreviewContainerWidth(width);
      } else {
        updateWidth();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [exportPdfSettings.isOpen]);

  const previewScale = Math.min(1, Math.max(0.35, (previewContainerWidth - 32) / 820));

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
      setPreviewDocHeight(2360);
    }
    return () => { active = false; };
  }, [exportPdfSettings.isOpen, exportPdfSettings.basemap, exportPdfSettings.coordinateSystem, exportPdfSettings.polygon]);

  const hasUserInteractedRef = useRef<boolean>(false);
  const [activeMapCoord, _setActiveMapCoord] = useState<GeographicCoord | null>(null);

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
      showToast(errorsFound.join(' '), 'error');
      return;
    }

    if (lat !== null && lon !== null) {
      hasUserInteractedRef.current = true;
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

  // Sync Hitung Luas App Tab to activeTab='BIDANG' while keeping digitization off by default
  useEffect(() => {
    if (currentAppTab === 'HITUNG_LUAS') {
      setActiveTab('BIDANG');
      if (draftVertices.length === 0) {
        setIsDrafting(false);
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
      showToast('Mohon masukkan nilai koordinat secara lengkap.', 'warning');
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
      showToast('Mohon masukkan semua data offset secara lengkap.', 'warning');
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
            error: 'Koordinat di luar rentang valid (Lintang -90° s.d. 90°, Bujur -180° s.d. 180°).'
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
            error: isConvertedValid ? undefined : 'Koordinat tidak dapat dikonversi. Periksa angka dan zona yang dimasukkan.'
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
            error: isConvertedValid ? undefined : 'Koordinat tidak dapat dikonversi. Periksa angka dan zona yang dimasukkan.'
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
  }, []);

  // Silent initial GPS lookup on mount (fallback quietly to Indonesia view if denied/unavailable)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return;
    }

    let isMounted = true;
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!isMounted || hasUserInteractedRef.current) return;
          if (typeof pos.coords.accuracy === 'number' && pos.coords.accuracy > 5000) return;
          const { latitude, longitude, accuracy } = pos.coords;
          if (
            typeof latitude !== 'number' ||
            typeof longitude !== 'number' ||
            isNaN(latitude) ||
            isNaN(longitude) ||
            !isFinite(latitude) ||
            !isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
          ) {
            return;
          }

          try {
            const out = convertFromGeo(latitude, longitude);
            const acc =
              typeof accuracy === 'number' && !isNaN(accuracy) && isFinite(accuracy)
                ? accuracy
                : 10;
            setActiveMapCoord(out.geo);
            setUserGpsLocation({
              lat: latitude,
              lon: longitude,
              accuracy: acc,
              timestamp: Date.now(),
            });
            setLatInput(latitude.toFixed(6));
            setLonInput(longitude.toFixed(6));
            setResults(out);
            syncDmsInputs(latitude, longitude);
            setUtmX(out.utm.x.toFixed(4));
            setUtmY(out.utm.y.toFixed(4));
            setUtmZone(out.utm.zone);
            setUtmHemi(out.utm.hemi);
            setTm3X(out.tm3.x.toFixed(4));
            setTm3Y(out.tm3.y.toFixed(4));
            setTm3Zone(out.tm3.zone);
            setTm3ZoneMode('AUTO');
          } catch {
            // Silent fallback to initial Indonesia map view
          }
        },
        () => {
          // Silent fallback: no alert, toast, or error state when permission is denied or times out
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
      );
    } catch {
      // Silent fallback
    }

    return () => {
      isMounted = false;
    };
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
    hasUserInteractedRef.current = true;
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

        setLatInput(latDec.toFixed(6));
        setLonInput(lonDec.toFixed(6));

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

        setLatInput(out.geo.lat.toFixed(6));
        setLonInput(out.geo.lon.toFixed(6));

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

        setLatInput(out.geo.lat.toFixed(6));
        setLonInput(out.geo.lon.toFixed(6));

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
    if (!exportPdfSettings.polygon || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const { generateAndDownloadPDF } = await import('./utils/reportGenerator');
      await generateAndDownloadPDF(exportPdfSettings.polygon, {
        basemap: exportPdfSettings.basemap,
        coordinateSystem: exportPdfSettings.coordinateSystem
      });
      setExportPdfSettings(prev => ({ ...prev, isOpen: false }));
      showToast('Laporan PDF berhasil dibuat dan diunduh.', 'success');
    } catch (err: unknown) {
      console.error(err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      showToast(`Gagal membuat PDF laporan${detail}.`, 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Map click triggers updates

  const handleDownloadDXF = (crs: 'UTM' | 'TM3' = 'UTM') => {
    if (batchList.length === 0) {
      showToast('Tidak ada data batch untuk diekspor ke DXF.', 'warning');
      return;
    }
    
    const dxfContent = generateBatchDXF(batchList, crs);
    const blob = new Blob([dxfContent], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'hasil_konversi_batch.dxf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Berkas DXF (${crs}) berhasil diunduh.`, 'success');
  };


  const handleMapClick = (lat: number, lon: number) => {
    hasUserInteractedRef.current = true;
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

    setLatInput(lat.toFixed(6));
    setLonInput(lon.toFixed(6));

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
    hasUserInteractedRef.current = true;
    setResults({
      geo: item.geo,
      utm: item.utm,
      tm3: item.tm3,
    });
    setActiveMapCoord({ ...item.geo });
    setTimeout(() => { document.getElementById('gis-map-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);

    setLatInput(item.geo.lat.toFixed(6));
    setLonInput(item.geo.lon.toFixed(6));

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
          hasUserInteractedRef.current = true;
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
    setLatInput(lat.toFixed(6));
    setLonInput(lon.toFixed(6));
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
        hasUserInteractedRef.current = true;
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
        const out = convertFromUtm(first, second, utmZone, utmHemi);
        hasUserInteractedRef.current = true;
        setUtmX(first.toString());
        setUtmY(second.toString());
        setResults(out);
        setActiveMapCoord(out.geo);
        setLatInput(out.geo.lat.toFixed(6));
        setLonInput(out.geo.lon.toFixed(6));
        syncDmsInputs(out.geo.lat, out.geo.lon);
        setTm3X(out.tm3.x.toFixed(4));
        setTm3Y(out.tm3.y.toFixed(4));
        setTm3Zone(out.tm3.zone);
        setTm3ZoneMode('AUTO');
        setSmartPasteFeedback(`UTM ${utmZone}${utmHemi} terdeteksi (E ${first}, N ${second})`);
        setTimeout(() => setSmartPasteFeedback(null), 3000);
        return true;
      } else if (activeTab === 'TM3') {
        const out = convertFromTm3(first, second, tm3Zone);
        hasUserInteractedRef.current = true;
        setTm3X(first.toString());
        setTm3Y(second.toString());
        setResults(out);
        setActiveMapCoord(out.geo);
        setLatInput(out.geo.lat.toFixed(6));
        setLonInput(out.geo.lon.toFixed(6));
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
    hasUserInteractedRef.current = true;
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
    if (!results) return;
    const sep = copyFormatMode === 'TAB' ? '\t' : ', ';
    const text = [
      `WGS84\t${results.geo.lat.toFixed(6)}${sep}${results.geo.lon.toFixed(6)}`,
      `DMS\t${getDmsString(results.geo.lat, true)}${sep}${getDmsString(results.geo.lon, false)}`,
      `UTM (${results.utm.zone}${results.utm.hemi})\t${results.utm.x.toFixed(4)}${sep}${results.utm.y.toFixed(4)}`,
      `TM-3° (${results.tm3.zone})\t${results.tm3.x.toFixed(4)}${sep}${results.tm3.y.toFixed(4)}`
    ].join('\n');
    handleCopy(text, 'all_results');
  };

  const handleSaveCurrentPointToHistory = () => {
    if (!results) return;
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

  const converterTabBar = (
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
  );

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
                title="Ambil koordinat lokasi saat ini (GPS)"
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
              activeTab === 'BATCH' ? (
                <BatchPanel
                  tabBar={converterTabBar}
                  isConverterTwoColumnDesktop={isConverterTwoColumnDesktop}
                  showBatchMap={showBatchMap}
                  onToggleBatchMap={() => setShowBatchMap((prev) => !prev)}
                  errors={errors}
                  batchSourceType={batchSourceType}
                  batchRawInput={batchRawInput}
                  batchList={batchList}
                  onBatchSourceTypeChange={setBatchSourceType}
                  onBatchRawInputChange={(text) => {
                    setBatchRawInput(text);
                    const parsed = parseBatchCoordinates(text, batchSourceType);
                    setBatchList(parsed);
                  }}
                  onBatchFileUpload={(file) => {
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
                  }}
                  onDownloadTemplateBatch={handleDownloadTemplateBatch}
                  onProcessBatch={handleProcessBatch}
                  onClearBatch={handleClearBatch}
                  copiedField={copiedField}
                  onViewActiveOnMap={handleViewActiveOnMap}
                  onFocusBatchItem={(item) => {
                    if (item.isValid && item.lat !== null && item.lon !== null) {
                      setActiveMapCoord({ lat: item.lat, lon: item.lon });
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setMobileView('MAP');
                      }
                    }
                  }}
                  onDeleteBatchItem={(id) =>
                    setBatchList((prev) => prev.filter((b) => b.id !== id))
                  }
                  onCopyBatchToExcel={handleCopyBatchToExcel}
                  onDownloadCSV={handleDownloadCSV}
                  onDownloadDXF={handleDownloadDXF}
                  history={history}
                  onSelectHistory={handleRestoreHistory}
                  onViewHistoryItemOnMap={handleViewHistoryItemOnMap}
                  onDeleteHistoryItem={handleDeleteHistoryItem}
                  onClearAllHistory={handleClearAllHistory}
                />
              ) : (
                <ConvertPanel
                  activeTab={activeTab}
                  tabBar={converterTabBar}
                  isConverterTwoColumnDesktop={isConverterTwoColumnDesktop}
                  smartPasteText={smartPasteText}
                  smartPasteFeedback={smartPasteFeedback}
                  onSmartPasteChange={(val) => {
                    setSmartPasteText(val);
                    applySmartCoordinatePair(val);
                  }}
                  onSmartPasteReset={() => {
                    setSmartPasteText('');
                    setSmartPasteFeedback(null);
                  }}
                  errors={errors}
                  latInput={latInput}
                  lonInput={lonInput}
                  onLatInputChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setLatInput(val);
                  }}
                  onLonInputChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setLonInput(val);
                  }}
                  dmsLatD={dmsLatD}
                  dmsLatM={dmsLatM}
                  dmsLatS={dmsLatS}
                  dmsLatDir={dmsLatDir}
                  dmsLonD={dmsLonD}
                  dmsLonM={dmsLonM}
                  dmsLonS={dmsLonS}
                  dmsLonDir={dmsLonDir}
                  onDmsLatDChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLatD(val);
                  }}
                  onDmsLatMChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLatM(val);
                  }}
                  onDmsLatSChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLatS(val);
                  }}
                  onDmsLatDirChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLatDir(val);
                  }}
                  onDmsLonDChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLonD(val);
                  }}
                  onDmsLonMChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLonM(val);
                  }}
                  onDmsLonSChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLonS(val);
                  }}
                  onDmsLonDirChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setDmsLonDir(val);
                  }}
                  utmZone={utmZone}
                  utmHemi={utmHemi}
                  utmX={utmX}
                  utmY={utmY}
                  onUtmZoneChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setUtmZone(val);
                  }}
                  onUtmHemiChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setUtmHemi(val);
                  }}
                  onUtmXChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setUtmX(val);
                  }}
                  onUtmYChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setUtmY(val);
                  }}
                  tm3Zone={tm3Zone}
                  tm3ZoneMode={tm3ZoneMode}
                  tm3X={tm3X}
                  tm3Y={tm3Y}
                  onTm3ZoneChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setTm3Zone(val);
                    setTm3ZoneMode('MANUAL');
                  }}
                  onTm3XChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setTm3X(val);
                  }}
                  onTm3YChange={(val) => {
                    hasUserInteractedRef.current = true;
                    setTm3Y(val);
                  }}
                  onFirstInputPaste={handleFirstInputPaste}
                  onCalculate={handleCalculate}
                  onSaveCurrentPointToHistory={handleSaveCurrentPointToHistory}
                  onViewActiveOnMap={handleViewActiveOnMap}
                  results={results}
                  copyFormatMode={copyFormatMode}
                  copiedField={copiedField}
                  onCopyFormatModeChange={setCopyFormatMode}
                  onCopyAllResults={handleCopyAllResults}
                  onCopy={handleCopy}
                  formatCoordinatePairForCopy={formatCoordinatePairForCopy}
                  getDmsString={getDmsString}
                  history={history}
                  onSelectHistory={handleRestoreHistory}
                  onViewHistoryItemOnMap={handleViewHistoryItemOnMap}
                  onDeleteHistoryItem={handleDeleteHistoryItem}
                  onClearAllHistory={handleClearAllHistory}
                />
              )
            ) : (
              <AreaPanel
                activeParcelCoords={activeParcelCoords}
                activeParcelArea={activeParcelArea}
                activeParcelPerimeter={activeParcelPerimeter}
                draftVertices={draftVertices}
                draftNama={draftNama}
                isDrafting={isDrafting}
                isSnapEnabled={isSnapEnabled}
                isShowDimensions={isShowDimensions}
                onDraftNamaChange={setDraftNama}
                onSnapEnabledChange={setIsSnapEnabled}
                onShowDimensionsChange={setIsShowDimensions}
                onToggleDrafting={() => {
                  setIsDrafting(!isDrafting);
                  if (!isDrafting && !draftNama) {
                    setDraftNama(`Bidang ${polygons.length + 1}`);
                  }
                }}
                onUndoVertex={() => {
                  if (draftVertices.length > 0) {
                    setDraftVertices((prev) => prev.slice(0, -1));
                  }
                }}
                onSaveParcel={() => {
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
                onCancelDrafting={() => {
                  if (draftVertices.length === 0) return;
                  setDraftVertices([]);
                }}
                onRemoveDraftVertex={(idx) =>
                  setDraftVertices((prev) => prev.filter((_, i) => i !== idx))
                }
                luasCoordSystem={luasCoordSystem}
                onLuasCoordSystemChange={setLuasCoordSystem}
                manualLat={manualLat}
                manualLon={manualLon}
                onManualLatChange={setManualLat}
                onManualLonChange={setManualLon}
                manualDmsLatDeg={manualDmsLatDeg}
                manualDmsLatMin={manualDmsLatMin}
                manualDmsLatSec={manualDmsLatSec}
                manualDmsLatDir={manualDmsLatDir}
                onManualDmsLatDegChange={setManualDmsLatDeg}
                onManualDmsLatMinChange={setManualDmsLatMin}
                onManualDmsLatSecChange={setManualDmsLatSec}
                onManualDmsLatDirChange={setManualDmsLatDir}
                manualDmsLonDeg={manualDmsLonDeg}
                manualDmsLonMin={manualDmsLonMin}
                manualDmsLonSec={manualDmsLonSec}
                manualDmsLonDir={manualDmsLonDir}
                onManualDmsLonDegChange={setManualDmsLonDeg}
                onManualDmsLonMinChange={setManualDmsLonMin}
                onManualDmsLonSecChange={setManualDmsLonSec}
                onManualDmsLonDirChange={setManualDmsLonDir}
                manualUtmX={manualUtmX}
                manualUtmY={manualUtmY}
                manualUtmZone={manualUtmZone}
                manualUtmHemi={manualUtmHemi}
                onManualUtmXChange={setManualUtmX}
                onManualUtmYChange={setManualUtmY}
                onManualUtmZoneChange={setManualUtmZone}
                onManualUtmHemiChange={setManualUtmHemi}
                manualTm3X={manualTm3X}
                manualTm3Y={manualTm3Y}
                manualTm3Zone={manualTm3Zone}
                onManualTm3XChange={setManualTm3X}
                onManualTm3YChange={setManualTm3Y}
                onManualTm3ZoneChange={setManualTm3Zone}
                onTambahTitikManual={handleTambahTitikManual}
                onDownloadTemplateLuas={handleDownloadTemplateLuas}
                onImportLuasBatch={handleImportLuasBatch}
                polygons={polygons}
                selectedPolygonId={selectedPolygonId}
                onLoadParcel={(parcel) => {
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
                onExportParcelPDF={exportPolygonToPDF}
                onDeleteParcel={(id) => {
                  setPolygons((prev) => prev.filter((p) => p.id !== id));
                  if (selectedPolygonId === id) {
                    setSelectedPolygonId(null);
                  }
                }}
              />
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
          <div className="bg-white border border-[#DDE4EA] rounded-[6px] shadow-xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden text-[#142B3B]">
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
                    disabled={isExportingPdf}
                    onClick={handleConfirmExportPDF}
                    className="w-full h-10 px-4 rounded-[4px] bg-[#245B78] hover:bg-[#142B3B] disabled:bg-[#556775] disabled:cursor-not-allowed text-white font-sans text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isExportingPdf ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Membuat PDF...</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-4 h-4" />
                        <span>Unduh Laporan PDF</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isExportingPdf}
                    onClick={() => setExportPdfSettings((prev) => ({ ...prev, isOpen: false }))}
                    className="w-full h-9 px-4 rounded-[4px] border border-slate-300 bg-white hover:bg-[#F2F5F7] disabled:text-slate-400 disabled:cursor-not-allowed text-[#142B3B] font-sans text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>

              <div
                ref={previewContainerRef}
                className="flex-1 bg-[#F2F5F7] overflow-y-auto overflow-x-hidden p-4 relative min-h-[360px]"
              >
                {previewHtml ? (
                  <div
                    style={{
                      width: 820 * previewScale,
                      height: previewDocHeight * previewScale,
                      margin: '0 auto',
                    }}
                  >
                    <iframe
                      srcDoc={previewHtml}
                      scrolling="no"
                      onLoad={(e) => {
                        const h =
                          e.currentTarget.contentDocument?.documentElement.scrollHeight || 2360;
                        setPreviewDocHeight(h);
                      }}
                      style={{
                        width: 820,
                        height: previewDocHeight,
                        transform: `scale(${previewScale})`,
                        transformOrigin: 'top left',
                        border: 0,
                        display: 'block',
                      }}
                      title="Pratinjau Laporan PDF"
                    />
                  </div>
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

      {/* 6. NON-BLOCKING TOAST NOTIFICATION (SurveyMap Pro flat Swiss-grid style) */}
      {toast && (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          className={`fixed bottom-[72px] lg:bottom-5 right-4 z-[60] max-w-sm w-[calc(100vw-2rem)] sm:w-auto rounded-[6px] border px-3.5 py-2.5 shadow-sm flex items-start gap-2.5 font-sans text-xs transition-opacity ${
            toast.type === 'success'
              ? 'bg-white border-[#168C86] text-[#142B3B]'
              : toast.type === 'warning'
              ? 'bg-amber-50 border-amber-400 text-[#142B3B]'
              : 'bg-[#FEF2F2] border-[#B91C1C] text-[#7F1D1D]'
          }`}
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#168C86] shrink-0 mt-0.5" />
          )}
          {toast.type === 'warning' && (
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="w-6 h-6 -my-0.5 -mr-1 rounded-[4px] hover:bg-black/5 flex items-center justify-center shrink-0 text-[#556775] hover:text-[#142B3B] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}


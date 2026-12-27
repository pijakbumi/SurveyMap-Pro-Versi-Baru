import { BidangTanah } from '../types';
import { convertFromGeo, convertFromTm3, convertFromUtm } from './coordinateMath';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export interface PDFExportSettings {
  basemap: string;
  coordinateSystem: string;
}

const escapeHtml = (raw: string): string =>
  String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const fetchImageAsBase64 = async (url: string): Promise<string | null> => {
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith('image/')) return null;
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    }).then((val) => val || null);
  } catch {
    return null;
  }
};

const fetchImageWithFallback = async (urls: string[]): Promise<string | null> => {
  for (const url of urls) {
    const b64 = await fetchImageAsBase64(url);
    if (b64) return b64;
  }
  return null;
};

export const generateReportHTML = async (polygon: BidangTanah, settings: PDFExportSettings) => {
  const pts = polygon.coordinates.map((c) => {
    const out = convertFromGeo(c.lat, c.lon);
    return { geo: c, utm: out.utm, tm3: out.tm3 };
  });

  const getCoord = (p: {
    geo: { lat: number; lon: number };
    utm: { x: number; y: number };
    tm3: { x: number; y: number };
  }) => {
    if (settings.coordinateSystem === 'tm3') return { x: p.tm3.x, y: p.tm3.y };
    if (settings.coordinateSystem === 'wgs84') return { x: p.geo.lon, y: p.geo.lat };
    return { x: p.utm.x, y: p.utm.y };
  };

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;

  pts.forEach((p) => {
    const c = getCoord(p);
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;

    if (p.geo.lat < minLat) minLat = p.geo.lat;
    if (p.geo.lat > maxLat) maxLat = p.geo.lat;
    if (p.geo.lon < minLon) minLon = p.geo.lon;
    if (p.geo.lon > maxLon) maxLon = p.geo.lon;
  });

  const rangeX = maxX - minX || 0.0001;
  const rangeY = maxY - minY || 0.0001;
  const padding = 70;
  const svgW = 500;
  const svgH = 420;

  const rawScale = Math.min((svgW - 2 * padding) / rangeX, (svgH - 2 * padding) / rangeY);

  let scaleDenominator: number;
  if (settings.coordinateSystem === 'wgs84') {
    scaleDenominator = (3779.52 * 111320) / rawScale;
  } else {
    scaleDenominator = 3779.52 / rawScale;
  }

  const roundScale = (val: number) => {
    if (val <= 100) return Math.ceil(val / 10) * 10;
    if (val <= 1000) return Math.ceil(val / 10) * 10;
    if (val <= 10000) return Math.ceil(val / 100) * 100;
    if (val <= 100000) return Math.ceil(val / 1000) * 1000;
    return Math.ceil(val / 10000) * 10000;
  };

  const niceScaleDenominator = roundScale(scaleDenominator);

  let scale: number;
  if (settings.coordinateSystem === 'wgs84') {
    scale = (3779.52 / niceScaleDenominator) * 111320;
  } else {
    scale = 3779.52 / niceScaleDenominator;
  }

  const finalSvgW = svgW;
  const finalSvgH = svgH;

  const mapX = (x: number) =>
    padding + (x - minX) * scale + (finalSvgW - 2 * padding - rangeX * scale) / 2;
  const mapY = (y: number) =>
    padding + (maxY - y) * scale + (finalSvgH - 2 * padding - rangeY * scale) / 2;

  const unmapX = (svgX: number) =>
    minX + (svgX - padding - (finalSvgW - 2 * padding - rangeX * scale) / 2) / scale;
  const unmapY = (svgY: number) =>
    maxY - (svgY - padding - (finalSvgH - 2 * padding - rangeY * scale) / 2) / scale;

  const svgPts = pts.map((p) => {
    const c = getCoord(p);
    return { x: mapX(c.x), y: mapY(c.y) };
  });

  const polygonPointsStr = svgPts.map((p) => `${p.x},${p.y}`).join(' ');

  let perimeter = 0;
  const edges = svgPts.map((p1, i) => {
    const p2 = svgPts[(i + 1) % svgPts.length];
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;

    const svgDx = p2.x - p1.x;
    const svgDy = p2.y - p1.y;
    let angle = Math.atan2(svgDy, svgDx) * (180 / Math.PI);
    if (angle > 90 || angle < -90) {
      angle += 180;
    }

    const utm1 = pts[i].utm;
    const utm2 = pts[(i + 1) % pts.length].utm;
    const dx = utm2.x - utm1.x;
    const dy = utm2.y - utm1.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    perimeter += dist;

    const distPx = Math.sqrt(svgDx * svgDx + svgDy * svgDy);
    return { midX, midY, angle, dist, distPx, fromIdx: i + 1, toIdx: ((i + 1) % svgPts.length) + 1 };
  });

  // Formatters (Indonesian decimal comma for area/perimeter/edge lengths; 4 decimals for table coords)
  const formatHa = (val: number) =>
    val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatMeters = (val: number) =>
    val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatSqm = (val: number) => Math.round(val).toLocaleString('id-ID');

  const safePolygonName = escapeHtml(polygon.nama);
  const safePolygonNameUpper = escapeHtml(polygon.nama.toUpperCase());

  const dateStr = new Date()
    .toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
    .toUpperCase();
  const reportId = escapeHtml(polygon.id.substring(0, 8).toUpperCase());
  const utmZoneLabel = pts.length > 0 ? `${pts[0].utm.zone}${pts[0].utm.hemi}` : '-';
  const tm3ZoneLabel = pts.length > 0 ? pts[0].tm3.zone : '-';

  const isWgs84 = settings.coordinateSystem === 'wgs84';
  const isUtm = settings.coordinateSystem === 'utm';
  const isTm3 = settings.coordinateSystem === 'tm3';

  const projectionShort = isWgs84
    ? 'WGS84 Geografis'
    : isTm3
    ? `TM-3° Zona ${tm3ZoneLabel}`
    : isUtm
    ? `UTM Zona ${utmZoneLabel}`
    : `Multi-CRS (UTM ${utmZoneLabel})`;

  const projectionFull = isWgs84
    ? 'Geografis WGS84 (Derajat Desimal)'
    : isTm3
    ? `TM-3° Zona ${tm3ZoneLabel} (DGN95 / WGS84)`
    : isUtm
    ? `UTM Zona ${utmZoneLabel} (WGS84)`
    : `WGS84 · UTM ${utmZoneLabel} · TM-3° ${tm3ZoneLabel}`;

  const tableUnitLabel = isWgs84 ? 'Satuan Derajat (°)' : 'Satuan Meter (m)';

  const basemapHeaderLabel =
    settings.basemap === 'none'
      ? 'Tanpa Basemap'
      : settings.basemap === 'satellite'
      ? 'Satellite Hybrid'
      : 'Peta Jalan (OSM)';

  const basemapLegendLabel =
    settings.basemap === 'none'
      ? 'Tanpa Basemap (Poligon)'
      : settings.basemap === 'satellite'
      ? 'Citra Satelit Hybrid'
      : 'Peta Jalan (OSM)';

  const isSatellite = settings.basemap === 'satellite';
  let tileHtml = '';
  const hasBasemap = settings.basemap !== 'none' && pts.length > 0;

  if (hasBasemap) {
    const xLeft = unmapX(0);
    const xRight = unmapX(finalSvgW);
    const yTop = unmapY(0);
    const yBottom = unmapY(finalSvgH);

    let expMinLat: number;
    let expMaxLat: number;
    let expMinLon: number;
    let expMaxLon: number;

    if (settings.coordinateSystem === 'tm3') {
      const zone = pts[0].tm3.zone;
      const p1 = convertFromTm3(xLeft, yBottom, zone);
      const p2 = convertFromTm3(xRight, yTop, zone);
      expMinLon = Math.min(p1.geo.lon, p2.geo.lon);
      expMaxLon = Math.max(p1.geo.lon, p2.geo.lon);
      expMinLat = Math.min(p1.geo.lat, p2.geo.lat);
      expMaxLat = Math.max(p1.geo.lat, p2.geo.lat);
    } else if (settings.coordinateSystem === 'utm') {
      const zone = pts[0].utm.zone;
      const hemi = pts[0].utm.hemi;
      const p1 = convertFromUtm(xLeft, yBottom, zone, hemi);
      const p2 = convertFromUtm(xRight, yTop, zone, hemi);
      expMinLon = Math.min(p1.geo.lon, p2.geo.lon);
      expMaxLon = Math.max(p1.geo.lon, p2.geo.lon);
      expMinLat = Math.min(p1.geo.lat, p2.geo.lat);
      expMaxLat = Math.max(p1.geo.lat, p2.geo.lat);
    } else {
      expMinLon = Math.min(xLeft, xRight);
      expMaxLon = Math.max(xLeft, xRight);
      expMinLat = Math.min(yBottom, yTop);
      expMaxLat = Math.max(yBottom, yTop);
    }

    const maxDiff = Math.max(expMaxLat - expMinLat, expMaxLon - expMinLon);
    let zoom = 19;
    if (maxDiff > 0.1) zoom = 13;
    else if (maxDiff > 0.05) zoom = 14;
    else if (maxDiff > 0.02) zoom = 15;
    else if (maxDiff > 0.01) zoom = 16;
    else if (maxDiff > 0.005) zoom = 17;
    else if (maxDiff > 0.002) zoom = 18;

    const lon2tile = (lon: number, z: number) =>
      Math.floor(((lon + 180) / 360) * Math.pow(2, z));
    const lat2tile = (lat: number, z: number) =>
      Math.floor(
        ((1 -
          Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) /
            Math.PI) /
          2) *
          Math.pow(2, z)
      );
    const tile2lon = (x: number, z: number) => (x / Math.pow(2, z)) * 360 - 180;
    const tile2lat = (y: number, z: number) => {
      const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
      return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    };

    const txMin = lon2tile(expMinLon, zoom);
    const txMax = lon2tile(expMaxLon, zoom);
    const tyMin = lat2tile(expMaxLat, zoom);
    const tyMax = lat2tile(expMinLat, zoom);

    const tileTasks: Array<{
      svgX: number;
      svgY: number;
      w: number;
      h: number;
      urls: string[];
    }> = [];

    for (let tx = txMin; tx <= txMax; tx++) {
      for (let ty = tyMin; ty <= tyMax; ty++) {
        const lat1 = tile2lat(ty, zoom);
        const lon1 = tile2lon(tx, zoom);
        const lat2 = tile2lat(ty + 1, zoom);
        const lon2 = tile2lon(tx + 1, zoom);

        const p1 = convertFromGeo(lat1, lon1);
        const p2 = convertFromGeo(lat2, lon2);

        const c1 = getCoord({ geo: p1.geo, utm: p1.utm, tm3: p1.tm3 });
        const c2 = getCoord({ geo: p2.geo, utm: p2.utm, tm3: p2.tm3 });

        const x1 = mapX(c1.x);
        const y1 = mapY(c1.y);
        const x2 = mapX(c2.x);
        const y2 = mapY(c2.y);

        const svgX = Math.min(x1, x2);
        const svgY = Math.min(y1, y2);
        const w = Math.abs(x2 - x1);
        const h = Math.abs(y2 - y1);

        const shard = (Math.abs(tx) + Math.abs(ty)) % 4;
        const urls = isSatellite
          ? [
              // Match MapComponent default basemap: Google Maps Satellite Hybrid
              `https://mt${shard}.google.com/vt/lyrs=y&x=${tx}&y=${ty}&z=${zoom}`,
              // Fallback if Google tile fails due to CORS/network
              `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`,
            ]
          : [`https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`];

        tileTasks.push({ svgX, svgY, w, h, urls });
      }
    }

    const fetchedTiles = await Promise.all(
      tileTasks.map(async (t) => {
        const b64 = await fetchImageWithFallback(t.urls);
        return b64
          ? `<image x="${t.svgX}" y="${t.svgY}" width="${t.w + 0.5}" height="${t.h + 0.5}" href="${b64}" preserveAspectRatio="none" opacity="${isSatellite ? 1.0 : 0.85}"/>`
          : '';
      })
    );
    tileHtml = fetchedTiles.join('');
  }

  // Swiss-cartographic SurveyMap Pro Palette
  const cWhite = '#FFFFFF';
  const cLight = '#F2F5F7';
  const cNavy = '#142B3B';
  const cBlue = '#245B78';
  const cTeal = '#168C86';
  const cSlate = '#556775';
  const cLine = '#DDE4EA';
  const cDanger = '#B91C1C';
  const cDangerBg = '#FEF2F2';

  const polyStroke = isSatellite ? '#38BDF8' : cBlue;
  const polyFill = isSatellite ? '#38BDF8' : cTeal;

  const swText = isWgs84
    ? `${minX.toFixed(4)}° / ${minY.toFixed(4)}°`
    : `${minX.toFixed(1)} mE / ${minY.toFixed(1)} mN`;
  const neText = isWgs84
    ? `${maxX.toFixed(4)}° / ${maxY.toFixed(4)}°`
    : `${maxX.toFixed(1)} mE / ${maxY.toFixed(1)} mN`;

  const swLegendText = isWgs84
    ? `${minY.toFixed(4)}°, ${minX.toFixed(4)}°`
    : `${minX.toFixed(1)} mE, ${minY.toFixed(1)} mN`;
  const neLegendText = isWgs84
    ? `${maxY.toFixed(4)}°, ${maxX.toFixed(4)}°`
    : `${maxX.toFixed(1)} mE, ${maxY.toFixed(1)} mN`;

  const markerRadius = Math.max(5.5, Math.min(9.5, 200 / Math.max(pts.length, 1)));
  const markerFontSize = Math.max(5, Math.min(8.5, markerRadius * 0.95));

  // Automatic pagination for coordinate table (~20 rows per page for single-CRS, 16 for taller multi-CRS rows)
  const isMultiCrs = !isWgs84 && !isUtm && !isTm3;
  const rowsPerPage = isMultiCrs ? 16 : 20;
  const disclaimerFitLimit = isMultiCrs ? 8 : 12;

  const tableChunks: Array<{ start: number; end: number }> = [];
  if (pts.length === 0) {
    tableChunks.push({ start: 0, end: 0 });
  } else {
    for (let i = 0; i < pts.length; i += rowsPerPage) {
      tableChunks.push({ start: i, end: Math.min(i + rowsPerPage, pts.length) });
    }
  }
  const lastChunk = tableChunks[tableChunks.length - 1];
  const lastChunkRowCount = lastChunk.end - lastChunk.start;
  const splitDisclaimerPage = lastChunkRowCount > disclaimerFitLimit;
  const totalPages = 1 + tableChunks.length + (splitDisclaimerPage ? 1 : 0);

  const buildRunningHeader = () => `
    <div class="running-header">
      <div class="rh-left">SURVEYMAP PRO &middot; LAPORAN PERHITUNGAN BIDANG</div>
      <div class="rh-right">ID: <span class="mono">${reportId}</span> &nbsp;&middot;&nbsp; ${safePolygonNameUpper}</div>
    </div>
  `;

  const buildRunningFooter = (pageNum: number) => `
    <div class="running-footer">
      <div class="rf-left">Dihasilkan otomatis oleh sistem SurveyMap Pro pada ${dateStr}</div>
      <div class="rf-right">Halaman ${pageNum} dari ${totalPages}</div>
    </div>
  `;

  const buildTableHeader = () => {
    if (isWgs84) {
      return `
        <tr>
          <th class="center" style="width: 58px;">Titik</th>
          <th class="right">Latitude (&deg;)</th>
          <th class="right">Longitude (&deg;)</th>
          <th class="center" style="width: 82px;">Datum</th>
          <th class="right" style="width: 132px;">Panjang Sisi (m)</th>
        </tr>
      `;
    }
    if (isTm3) {
      return `
        <tr>
          <th class="center" style="width: 58px;">Titik</th>
          <th class="right">X / Easting (m)</th>
          <th class="right">Y / Northing (m)</th>
          <th class="center" style="width: 78px;">Zona</th>
          <th class="right" style="width: 132px;">Panjang Sisi (m)</th>
        </tr>
      `;
    }
    if (isUtm) {
      return `
        <tr>
          <th class="center" style="width: 58px;">Titik</th>
          <th class="right">X / Easting (m)</th>
          <th class="right">Y / Northing (m)</th>
          <th class="center" style="width: 78px;">Zona</th>
          <th class="right" style="width: 132px;">Panjang Sisi (m)</th>
        </tr>
      `;
    }
    return `
      <tr>
        <th class="center" style="width: 44px;">Titik</th>
        <th class="right">WGS84 (Lat / Lon)</th>
        <th class="right">UTM (E / N / Zona)</th>
        <th class="right">TM-3&deg; (X / Y / Zona)</th>
        <th class="right" style="width: 112px;">Panjang Sisi (m)</th>
      </tr>
    `;
  };

  const buildTableRows = (startIdx: number, endIdx: number) =>
    pts
      .slice(startIdx, endIdx)
      .map((p, offset) => {
        const i = startIdx + offset;
        const edge = edges[i];
        const edgeLabel = `${edge.fromIdx}&ndash;${edge.toIdx}: ${formatMeters(edge.dist)}`;
        if (isWgs84) {
          return `
            <tr>
              <td class="center idx-cell">${i + 1}</td>
              <td class="right mono">${p.geo.lat.toFixed(4)}</td>
              <td class="right mono">${p.geo.lon.toFixed(4)}</td>
              <td class="center mono zone-cell">WGS84</td>
              <td class="right mono edge-cell">${edgeLabel}</td>
            </tr>
          `;
        }
        if (isTm3) {
          return `
            <tr>
              <td class="center idx-cell">${i + 1}</td>
              <td class="right mono">${p.tm3.x.toFixed(4)}</td>
              <td class="right mono">${p.tm3.y.toFixed(4)}</td>
              <td class="center mono zone-cell">${p.tm3.zone}</td>
              <td class="right mono edge-cell">${edgeLabel}</td>
            </tr>
          `;
        }
        if (isUtm) {
          return `
            <tr>
              <td class="center idx-cell">${i + 1}</td>
              <td class="right mono">${p.utm.x.toFixed(4)}</td>
              <td class="right mono">${p.utm.y.toFixed(4)}</td>
              <td class="center mono zone-cell">${p.utm.zone}${p.utm.hemi}</td>
              <td class="right mono edge-cell">${edgeLabel}</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td class="center idx-cell">${i + 1}</td>
            <td class="right mono small-multi">${p.geo.lat.toFixed(4)}<br/>${p.geo.lon.toFixed(4)}</td>
            <td class="right mono small-multi">${p.utm.x.toFixed(4)}<br/>${p.utm.y.toFixed(4)} <span class="zone-inline">${p.utm.zone}${p.utm.hemi}</span></td>
            <td class="right mono small-multi">${p.tm3.x.toFixed(4)}<br/>${p.tm3.y.toFixed(4)} <span class="zone-inline">${p.tm3.zone}</span></td>
            <td class="right mono edge-cell">${edgeLabel}</td>
          </tr>
        `;
      })
      .join('');

  const disclaimerSectionHtml = `
    <section class="disclaimer-section">
      <div class="sec-head" style="margin-bottom: 10px;">
        <div class="sec-title">
          <span class="sec-idx mono">03</span>
          <h2>Syarat, Ketentuan, dan Penolakan Jaminan (Disclaimer)</h2>
        </div>
      </div>
      <div class="disc-subtitle">Hasil Digitasi dan Perhitungan Luas Bidang Tanah Digital</div>

      <div class="warning-box">
        <strong class="warn-label">PENTING:</strong> Peta sketsa, koordinat titik, dan luas bidang dalam laporan ini <strong>bukan produk hukum resmi</strong> dan <strong>tidak memiliki kekuatan hukum</strong>.
      </div>

      <div class="disc-body">
        <div class="disc-item">
          <div class="disc-heading">1. Dasar Data dan Keterbatasan Akurasi</div>
          <p>Digitasi dilakukan di atas citra satelit (basemap satellite), bukan hasil pengukuran terestris atau kadastral. Metode ini berpotensi mengandung pergeseran geometris, distorsi proyeksi, dan keterbatasan resolusi spasial yang memengaruhi presisi batas bidang yang diplot.</p>
        </div>

        <div class="disc-item">
          <div class="disc-heading">2. Bukan Batas Bidang Tanah Resmi</div>
          <p>Garis batas dan titik koordinat tidak menggantikan atau merepresentasikan batas kepemilikan tanah yang sah.</p>
        </div>

        <div class="disc-item">
          <div class="disc-heading">3. Larangan Penggunaan dan Batasan Tanggung Jawab</div>
          <p style="margin-bottom: 5px;">Laporan disediakan sebagaimana adanya dan dilarang dijadikan:</p>
          <div class="disc-list">
            <div>a. alat bukti hukum atau dokumen formal dalam sengketa pertanahan, di dalam maupun di luar pengadilan;</div>
            <div>b. dasar transaksi jual-beli, sewa-menyewa, agunan perbankan, atau penetapan nilai investasi yang mengikat secara finansial;</div>
            <div>c. acuan konstruksi fisik atau pemancangan patok batas riil tanpa verifikasi lapangan.</div>
          </div>
          <p style="margin-top: 8px;">Penyedia dibebaskan dari segala tuntutan hukum serta kerugian materiil maupun immateriil &mdash; langsung, tidak langsung, maupun konsekuensial &mdash; yang timbul akibat kelalaian, kesalahan interpretasi, atau penyalahgunaan laporan oleh pengguna maupun pihak ketiga.</p>
        </div>

        <div class="disc-item">
          <div class="disc-heading">4. Rekomendasi Penggunaan</div>
          <p>Laporan ber-ID <strong class="mono" style="color:${cNavy};">${reportId}</strong> ini hanya berlaku untuk estimasi awal, perencanaan internal informal, atau studi akademik. Kepastian luas dan batas yang berkekuatan hukum tetap wajib diperoleh melalui permohonan pengukuran resmi sesuai ketentuan perundang-undangan yang berlaku.</p>
        </div>
      </div>
    </section>
  `;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #ffffff;
      color: ${cNavy};
      font-family: 'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .mono {
      font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-variant-numeric: tabular-nums slashed-zero;
    }
    .report-root {
      width: 820px;
      margin: 0 auto;
      background: #ffffff;
    }
    .report-page {
      width: 820px;
      height: 1160px;
      background: ${cWhite};
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;
      page-break-after: always;
    }
    .report-page:last-child {
      page-break-after: auto;
    }
    .page-inner {
      flex: 1;
      padding: 28px 46px 16px;
      display: flex;
      flex-direction: column;
    }
    .page-inner.page1-inner {
      padding-top: 26px;
    }

    /* 3-color top accent strip: Navy -> Blue -> Teal */
    .accent-bar {
      height: 6px;
      width: 100%;
      display: flex;
      flex-shrink: 0;
    }
    .accent-bar .seg-navy { width: 42%; background: ${cNavy}; }
    .accent-bar .seg-blue { width: 32%; background: ${cBlue}; }
    .accent-bar .seg-teal { width: 26%; background: ${cTeal}; }

    /* Page 1 Editorial Header */
    .p1-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 24px;
      padding-bottom: 16px;
      border-bottom: 1.5px solid ${cNavy};
    }
    .p1-kicker {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: ${cTeal};
      margin-bottom: 6px;
    }
    .p1-title {
      font-size: 30px;
      line-height: 1.1;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: ${cNavy};
    }
    .p1-meta {
      text-align: right;
      font-size: 12px;
      line-height: 1.65;
      color: ${cSlate};
      flex-shrink: 0;
    }
    .p1-meta strong {
      color: ${cNavy};
      font-weight: 600;
    }

    /* Flat 3-column Metric Strip */
    .metric-strip {
      margin-top: 18px;
      background: ${cLight};
      border-top: 1px solid ${cLine};
      border-right: 1px solid ${cLine};
      border-bottom: 1px solid ${cLine};
      border-left: 3.5px solid ${cTeal};
      display: grid;
      grid-template-columns: 1.6fr 1fr 0.9fr;
    }
    .metric-cell {
      padding: 15px 20px;
      border-right: 1px solid ${cLine};
    }
    .metric-cell:last-child {
      border-right: none;
    }
    .metric-label {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${cSlate};
      margin-bottom: 6px;
    }
    .metric-val {
      font-size: 21px;
      font-weight: 700;
      color: ${cNavy};
      line-height: 1.2;
      white-space: nowrap;
    }
    .metric-val.teal {
      color: ${cTeal};
    }
    .metric-val .unit {
      font-family: 'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-size: 12.5px;
      font-weight: 500;
      color: ${cSlate};
      margin-left: 3px;
    }
    .metric-val .sub-ha {
      font-size: 15.5px;
      font-weight: 600;
      color: ${cTeal};
      margin-left: 6px;
    }

    /* Section Headings */
    .sec-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 16px;
      margin-bottom: 12px;
      padding-bottom: 6px;
      border-bottom: 1px solid ${cLine};
    }
    .sec-title {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }
    .sec-idx {
      font-size: 12.5px;
      font-weight: 700;
      color: ${cTeal};
    }
    .sec-title h2 {
      font-size: 16px;
      font-weight: 700;
      color: ${cNavy};
      letter-spacing: -0.01em;
    }
    .sec-meta {
      font-size: 11.5px;
      color: ${cSlate};
      white-space: nowrap;
    }

    /* Map Frame + Attached Legend Strip */
    .sketch-section {
      margin-top: 24px;
    }
    .map-frame {
      border: 1.5px solid ${cNavy};
      background: ${cWhite};
      padding: 8px;
    }
    .map-frame svg {
      display: block;
      width: 100%;
      height: auto;
    }
    .legend-strip {
      background: ${cLight};
      border: 1px solid ${cLine};
      border-top: none;
      padding: 13px 16px;
      display: grid;
      grid-template-columns: 1.05fr 1fr 1.25fr;
      gap: 16px;
    }
    .legend-col-title {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${cNavy};
      margin-bottom: 7px;
    }
    .legend-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      color: ${cNavy};
      margin-bottom: 5px;
      line-height: 1.35;
    }
    .legend-row:last-child {
      margin-bottom: 0;
    }
    .legend-line-swatch {
      width: 16px;
      height: 3px;
      background: ${cBlue};
      display: inline-block;
      flex-shrink: 0;
    }
    .legend-dot-swatch {
      width: 11px;
      height: 11px;
      border-radius: 999px;
      background: ${cBlue};
      border: 2px solid #ffffff;
      box-shadow: 0 0 0 1px ${cBlue};
      display: inline-block;
      margin: 0 2.5px;
      flex-shrink: 0;
    }
    .legend-text {
      font-size: 11.5px;
      color: ${cNavy};
      line-height: 1.65;
    }
    .legend-coords {
      font-size: 10.5px;
      color: ${cNavy};
      line-height: 1.75;
    }

    /* Running Header (Page 2+) */
    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 46px 10px;
      border-bottom: 1px solid ${cLine};
      flex-shrink: 0;
    }
    .rh-left {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: ${cNavy};
    }
    .rh-right {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: ${cSlate};
    }

    /* Running Footer (All Pages) */
    .running-footer {
      margin-top: auto;
      padding: 12px 46px 20px;
      border-top: 1px solid ${cLine};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10.5px;
      flex-shrink: 0;
    }
    .rf-left {
      color: ${cSlate};
    }
    .rf-right {
      font-weight: 600;
      color: ${cNavy};
    }

    /* Page 2 Coordinate Table */
    .table-section {
      margin-top: 8px;
    }
    .coord-table-wrap {
      border: 1px solid ${cLine};
      background: ${cWhite};
    }
    table.coord-table {
      width: 100%;
      border-collapse: collapse;
    }
    table.coord-table thead th {
      background: ${cNavy};
      color: #ffffff;
      font-size: 12px;
      font-weight: 600;
      padding: 10px 14px;
      border-bottom: 2.5px solid ${cTeal};
      vertical-align: middle;
      line-height: 1.3;
    }
    table.coord-table tbody td {
      font-size: 12.5px;
      color: ${cNavy};
      padding: 9px 14px;
      border-bottom: 1px solid ${cLine};
      vertical-align: middle;
      line-height: 1.35;
    }
    table.coord-table tbody tr:nth-child(even) td {
      background: ${cLight};
    }
    table.coord-table tbody td.idx-cell {
      font-weight: 700;
      color: ${cNavy};
    }
    table.coord-table tbody td.zone-cell {
      font-size: 11.5px;
      color: ${cSlate};
    }
    table.coord-table tbody td.edge-cell {
      font-size: 12px;
      color: ${cNavy};
      white-space: nowrap;
    }
    table.coord-table tbody td.small-multi {
      font-size: 10.5px;
      line-height: 1.45;
    }
    .zone-inline {
      color: ${cTeal};
      font-weight: 600;
      font-size: 10px;
    }
    .center { text-align: center; }
    .right { text-align: right; }

    .table-summary-row {
      background: ${cLight};
      border-top: 1.5px solid ${cNavy};
      padding: 11px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      line-height: 1.3;
    }

    /* Preview-only page separation (does not affect PDF export) */
    body:not(.pdf-export-mode) {
      background: #F2F5F7;
      padding: 8px 0 16px;
    }
    body:not(.pdf-export-mode) .report-root {
      background: transparent;
    }
    body:not(.pdf-export-mode) .report-page {
      margin: 0 auto 16px;
      box-shadow: 0 1px 4px rgba(20, 43, 59, 0.12);
    }

    /* Export-only baseline compensation for html2canvas (total box heights unchanged) */
    body.pdf-export-mode {
      background: #ffffff;
      padding: 0;
    }
    body.pdf-export-mode .report-root {
      background: #ffffff;
    }
    body.pdf-export-mode .report-page {
      margin: 0;
      box-shadow: none;
    }
    body.pdf-export-mode table.coord-table thead th {
      padding-top: 6px;
      padding-bottom: 14px;
    }
    body.pdf-export-mode table.coord-table tbody td {
      padding-top: 5px;
      padding-bottom: 13px;
    }
    body.pdf-export-mode .table-summary-row {
      padding-top: 7px;
      padding-bottom: 15px;
    }
    body.pdf-export-mode .running-header {
      padding-top: 16px;
      padding-bottom: 14px;
    }
    body.pdf-export-mode .running-footer {
      padding-top: 8px;
      padding-bottom: 24px;
    }
    body.pdf-export-mode .legend-line-swatch,
    body.pdf-export-mode .legend-dot-swatch {
      position: relative;
      top: 3px;
    }
    .tsr-left {
      font-size: 12.5px;
      font-weight: 700;
      color: ${cNavy};
    }
    .tsr-right {
      font-size: 12.5px;
      font-weight: 700;
      color: ${cNavy};
      white-space: nowrap;
    }
    .tsr-sep {
      margin: 0 12px;
      color: ${cSlate};
      font-weight: 400;
    }

    /* Disclaimer Section (Clean Sans-Serif) */
    .disclaimer-section {
      margin-top: 30px;
    }
    .disc-subtitle {
      font-size: 12px;
      font-weight: 500;
      color: ${cSlate};
      margin-bottom: 12px;
    }
    .warning-box {
      background: ${cDangerBg};
      border-left: 3.5px solid ${cDanger};
      padding: 12px 16px;
      font-size: 12.5px;
      line-height: 1.55;
      color: ${cDanger};
      margin-bottom: 18px;
    }
    .warning-box .warn-label {
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .warning-box strong {
      font-weight: 700;
    }
    .disc-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      font-size: 12.5px;
      line-height: 1.58;
      color: #334654;
    }
    .disc-heading {
      font-size: 12.5px;
      font-weight: 700;
      color: ${cNavy};
      margin-bottom: 4px;
    }
    .disc-list {
      padding-left: 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  </style>
</head>
<body>
  <div class="report-root">
    <!-- ==================== HALAMAN 1 ==================== -->
    <div class="report-page">
      <div class="accent-bar">
        <div class="seg-navy"></div>
        <div class="seg-blue"></div>
        <div class="seg-teal"></div>
      </div>

      <div class="page-inner page1-inner">
        <header class="p1-header">
          <div>
            <div class="p1-kicker">SurveyMap Pro &middot; Laporan Pengukuran Bidang Digital</div>
            <h1 class="p1-title">${safePolygonName}</h1>
          </div>
          <div class="p1-meta">
            <div>ID Laporan: <strong class="mono">${reportId}</strong></div>
            <div>Sistem Proyeksi: <strong class="mono">${projectionShort}</strong></div>
            <div>Basemap: <strong>${basemapHeaderLabel}</strong> &middot; Skala: <strong class="mono">1:${niceScaleDenominator}</strong></div>
          </div>
        </header>

        <div class="metric-strip">
          <div class="metric-cell">
            <div class="metric-label">Luas Bidang</div>
            <div class="metric-val teal mono">${formatSqm(polygon.luasSqm)}<span class="unit">m&sup2;</span><span class="sub-ha">(${formatHa(polygon.luasHa)} Ha)</span></div>
          </div>
          <div class="metric-cell">
            <div class="metric-label">Keliling</div>
            <div class="metric-val mono">${formatMeters(perimeter)}<span class="unit">m</span></div>
          </div>
          <div class="metric-cell">
            <div class="metric-label">Jumlah Titik</div>
            <div class="metric-val mono">${pts.length}<span class="unit">titik</span></div>
          </div>
        </div>

        <section class="sketch-section">
          <div class="sec-head">
            <div class="sec-title">
              <span class="sec-idx mono">01</span>
              <h2>Sketsa Bidang</h2>
            </div>
            <div class="sec-meta mono">${projectionShort} &middot; Skala 1:${niceScaleDenominator}</div>
          </div>

          <div class="map-frame">
            <svg viewBox="0 0 ${finalSvgW} ${finalSvgH}" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="${finalSvgW}" height="${finalSvgH}" fill="${cLight}" stroke="${cLine}" stroke-width="1" />
              ${tileHtml}

              <!-- Parcel boundary with crisp casing for legibility on satellite imagery -->
              <polygon points="${polygonPointsStr}" fill="${polyFill}" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="${isSatellite ? 0.45 : 0.7}" stroke-width="4" stroke-linejoin="round" />
              <polygon points="${polygonPointsStr}" fill="none" stroke="${polyStroke}" stroke-width="2.4" stroke-linejoin="round" />

              <!-- Edge distance labels -->
              ${edges
                .map((e) => {
                  const fontSize = Math.min(11, Math.max(6.5, e.distPx * 0.12));
                  return `<text transform="translate(${e.midX}, ${e.midY}) rotate(${e.angle})" y="-5" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="${fontSize}" font-weight="700" fill="${cNavy}" paint-order="stroke" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round">${formatMeters(e.dist)} m</text>`;
                })
                .join('')}

              <!-- Numbered vertex markers -->
              <g font-family="'IBM Plex Sans', sans-serif" font-weight="700" font-size="${markerFontSize}" fill="#FFFFFF">
                ${svgPts
                  .map(
                    (p, i) => `
                  <circle cx="${p.x}" cy="${p.y}" r="${markerRadius}" fill="${cBlue}" stroke="#FFFFFF" stroke-width="1.8" />
                  <text x="${p.x}" y="${p.y + markerFontSize * 0.35}" text-anchor="middle">${i + 1}</text>
                `
                  )
                  .join('')}
              </g>

              <!-- Corner coordinate labels (positioned cleanly away from North Arrow badge) -->
              <g font-family="'IBM Plex Mono', monospace" font-size="8.5" font-weight="600">
                ${
                  isSatellite
                    ? `<text x="${finalSvgW - 10}" y="15" text-anchor="end" fill="#FFFFFF" paint-order="stroke" stroke="${cNavy}" stroke-width="3" stroke-linejoin="round" opacity="0.95">${neText}</text>
                       <text x="10" y="${finalSvgH - 9}" text-anchor="start" fill="#FFFFFF" paint-order="stroke" stroke="${cNavy}" stroke-width="3" stroke-linejoin="round" opacity="0.95">${swText}</text>`
                    : `<text x="${finalSvgW - 10}" y="15" text-anchor="end" fill="${cSlate}" paint-order="stroke" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round">${neText}</text>
                       <text x="10" y="${finalSvgH - 9}" text-anchor="start" fill="${cSlate}" paint-order="stroke" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round">${swText}</text>`
                }
              </g>

              <!-- High-contrast North Arrow badge positioned below top-right coordinate text -->
              <g transform="translate(${finalSvgW - 32}, 52)">
                <rect x="-18" y="-26" width="36" height="52" fill="#FFFFFF" fill-opacity="0.96" stroke="${cNavy}" stroke-width="1.5" />
                <polygon points="0,-19 0,3 -8,7" fill="${cNavy}" />
                <polygon points="0,-19 8,7 0,3" fill="${cBlue}" />
                <text x="0" y="20" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="11.5" font-weight="700" fill="${cNavy}">U</text>
              </g>
            </svg>
          </div>

          <div class="legend-strip">
            <div>
              <div class="legend-col-title">Legenda Sketsa</div>
              <div class="legend-row">
                <span class="legend-line-swatch"></span>
                <span>Batas Bidang Digital</span>
              </div>
              <div class="legend-row">
                <span class="legend-dot-swatch"></span>
                <span>Titik Sudut Batas (1&ndash;${pts.length})</span>
              </div>
            </div>
            <div>
              <div class="legend-col-title">Referensi Spasial</div>
              <div class="legend-text">
                <div>${projectionFull}</div>
                <div>Basemap: ${basemapLegendLabel}</div>
              </div>
            </div>
            <div>
              <div class="legend-col-title">Batas Koordinat Peta</div>
              <div class="legend-coords mono">
                <div>SW: ${swLegendText}</div>
                <div>NE: ${neLegendText}</div>
              </div>
            </div>
          </div>
        </section>
      </div>

      ${buildRunningFooter(1)}
    </div>

    <!-- ==================== HALAMAN 2..N (Daftar Koordinat Paginasi Otomatis) ==================== -->
    ${tableChunks
      .map((chunk, chunkIdx) => {
        const pageNum = chunkIdx + 2;
        const isFirstChunk = chunkIdx === 0;
        const isLastChunk = chunkIdx === tableChunks.length - 1;
        const titleSuffix = isFirstChunk ? '' : ' (Lanjutan)';
        return `
    <div class="report-page">
      ${buildRunningHeader()}

      <div class="page-inner">
        <section class="table-section">
          <div class="sec-head">
            <div class="sec-title">
              <span class="sec-idx mono">02</span>
              <h2>Daftar Koordinat Titik${titleSuffix}</h2>
            </div>
            <div class="sec-meta mono">${projectionShort} &middot; ${tableUnitLabel}</div>
          </div>

          <div class="coord-table-wrap">
            <table class="coord-table">
              <thead>
                ${buildTableHeader()}
              </thead>
              <tbody>
                ${buildTableRows(chunk.start, chunk.end)}
              </tbody>
            </table>
            ${
              isLastChunk
                ? `
            <div class="table-summary-row">
              <div class="tsr-left">Ringkasan Geometri ${safePolygonName} (${pts.length} Titik)</div>
              <div class="tsr-right mono">${formatHa(polygon.luasHa)} Ha<span class="tsr-sep">&nbsp;</span>Keliling: ${formatMeters(perimeter)} m</div>
            </div>
            `
                : ''
            }
          </div>
        </section>

        ${isLastChunk && !splitDisclaimerPage ? disclaimerSectionHtml : ''}
      </div>

      ${buildRunningFooter(pageNum)}
    </div>
        `;
      })
      .join('')}

    ${
      splitDisclaimerPage
        ? `
    <!-- ==================== HALAMAN TERAKHIR (Disclaimer) ==================== -->
    <div class="report-page">
      ${buildRunningHeader()}
      <div class="page-inner">
        ${disclaimerSectionHtml}
      </div>
      ${buildRunningFooter(totalPages)}
    </div>
    `
        : ''
    }
  </div>
</body>
</html>`;
};

export const generateAndDownloadPDF = async (polygon: BidangTanah, settings: PDFExportSettings) => {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.left = '-9999px';
  iframe.style.top = '0px';
  iframe.style.width = '840px';
  iframe.style.height = '4000px';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    throw new Error('Iframe document not accessible');
  }

  const html = await generateReportHTML(polygon, settings);

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();
  iframeDoc.body?.classList.add('pdf-export-mode');

  try {
    await iframeDoc.fonts?.ready;
    await new Promise((r) => setTimeout(r, 700));

    const pages = Array.from(iframeDoc.querySelectorAll('.report-page')) as HTMLElement[];
    if (pages.length === 0) throw new Error('Report pages not found in iframe');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < pages.length; i++) {
      const pageEl = pages[i];
      const canvas = await html2canvas(pageEl, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 820,
        scrollX: 0,
        scrollY: 0,
        width: 820,
        height: 1160,
      });

      const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
      if (i > 0) pdf.addPage();
      pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight, '', 'FAST');
    }

    pdf.save(`Laporan_Bidang_${polygon.nama.replace(/\s+/g, '_')}.pdf`);
  } catch (err: unknown) {
    console.error('PDF generation error', err);
    throw err instanceof Error ? err : new Error(String(err));
  } finally {
    document.body.removeChild(iframe);
  }
};

/**
 * Smart Kisaan — QR Code Generation Helper
 * Uses 'qrcode' npm package to generate QR codes for mobile scanning.
 */

import QRCode from "qrcode";

export type QrEcc = "L" | "M" | "Q" | "H";

/**
 * Resolves the best URL/URI target for the QR code so mobile devices
 * can scan and open it directly.
 */
export function buildVerificationQrTarget(trackingId: string): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : "";
    if (host !== "localhost" && host !== "127.0.0.1") {
      return `${window.location.protocol}//${host}${port}/dashboard?search=${encodeURIComponent(trackingId)}`;
    }
  }
  // Local network IP fallback for Wi-Fi mobile scanning:
  return `http://192.168.1.17:8080/dashboard?search=${encodeURIComponent(trackingId)}`;
}

/**
 * Generates an SVG Data URL of a verified QR code.
 * Uses official ISO/IEC 18004 4-module quiet zone for instant mobile recognition.
 */
export function generateQrDataUrl(text: string, sizePx: number = 200): string {
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    const margin = 4; // 4-module quiet zone mandated by ISO/IEC 18004
    const total = size + margin * 2;

    let path = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (qr.modules.get(r, c)) {
          path += `M${c + margin} ${r + margin}h1v1h-1z `;
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><path d="${path.trim()}" fill="#000000"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  } catch (err) {
    console.error("Failed to generate QR Data URL:", err);
    return "";
  }
}

/**
 * Draws the vector QR code directly onto a jsPDF instance.
 * Razor sharp at any zoom level, guaranteed scan recognition.
 */
export function drawQrCodeOnPdf(
  doc: any,
  text: string,
  xMm: number,
  yMm: number,
  sizeMm: number = 34
): void {
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
    const numModules = qr.modules.size;
    const quietZone = 4; // 4 modules required by ISO/IEC 18004
    const totalDim = numModules + quietZone * 2;
    const cellSize = sizeMm / totalDim;

    // Solid white background including quiet zone
    doc.setFillColor(255, 255, 255);
    doc.rect(xMm, yMm, sizeMm, sizeMm, "F");

    // Clean subtle outer border
    doc.setDrawColor(210, 210, 210);
    doc.setLineWidth(0.2);
    doc.rect(xMm, yMm, sizeMm, sizeMm, "S");

    // Draw dark modules
    doc.setFillColor(0, 0, 0);
    for (let r = 0; r < numModules; r++) {
      for (let c = 0; c < numModules; c++) {
        if (qr.modules.get(r, c)) {
          doc.rect(
            xMm + (c + quietZone) * cellSize,
            yMm + (r + quietZone) * cellSize,
            cellSize,
            cellSize,
            "F"
          );
        }
      }
    }
  } catch (err) {
    console.error("Failed to draw QR code on PDF:", err);
  }
}

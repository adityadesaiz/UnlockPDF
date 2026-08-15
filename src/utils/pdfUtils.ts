import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from 'jspdf';
import { PDFDocument } from 'pdf-lib';
import { PageInfo, ExportOptions, QualityPreset } from '../types';

// Configure pdfjs worker
if (typeof window !== 'undefined') {
  // Use a reliable CDN worker matching pdfjs-dist version or default fallback
  const pdfjsVersion = pdfjsLib.version || '4.10.38';
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.mjs`;
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export interface LoadPDFResult {
  isEncrypted: boolean;
  isUnlocked: boolean;
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  numPages: number;
  errorMessage: string | null;
}

export async function loadPDF(
  arrayBuffer: ArrayBuffer,
  password?: string
): Promise<LoadPDFResult> {
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer.slice(0)),
      password: password || '',
      // Ensure cMap is handled if needed
      cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/',
      cMapPacked: true,
    });

    const pdfDoc = await loadingTask.promise;
    return {
      isEncrypted: !!password, // or if it required password initially
      isUnlocked: true,
      pdfDoc,
      numPages: pdfDoc.numPages,
      errorMessage: null,
    };
  } catch (error: any) {
    const errStr = error?.message || error?.name || String(error);
    const isPasswordError =
      error?.name === 'PasswordException' ||
      errStr.toLowerCase().includes('password') ||
      errStr.toLowerCase().includes('incorrect') ||
      errStr.toLowerCase().includes('encrypted');

    if (isPasswordError) {
      if (!password) {
        return {
          isEncrypted: true,
          isUnlocked: false,
          pdfDoc: null,
          numPages: 0,
          errorMessage: 'This PDF file is password protected. Please enter password.',
        };
      } else {
        return {
          isEncrypted: true,
          isUnlocked: false,
          pdfDoc: null,
          numPages: 0,
          errorMessage: 'Incorrect password. Please try again.',
        };
      }
    }

    return {
      isEncrypted: false,
      isUnlocked: false,
      pdfDoc: null,
      numPages: 0,
      errorMessage: `Failed to load PDF: ${errStr}`,
    };
  }
}

export async function renderPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale: number = 1.5,
  rotation: number = 0
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale, rotation });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  if (context) {
    // Fill white background before rendering
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: context,
      canvas: canvas,
      viewport: viewport,
    }).promise;
  }

  return {
    canvas,
    width: viewport.width,
    height: viewport.height,
  };
}

export async function renderPageThumbnail(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  rotation: number = 0
): Promise<string> {
  const { canvas } = await renderPageToCanvas(pdfDoc, pageNumber, 0.6, rotation);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export async function createUnlockedPDFBlob(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pages: PageInfo[],
  options: ExportOptions,
  onProgress?: (progress: number, total: number) => void
): Promise<Blob> {
  const selectedPages = options.selectedPagesOnly
    ? pages.filter((p) => p.selected)
    : pages;

  if (selectedPages.length === 0) {
    throw new Error('No pages selected for export.');
  }

  // Determine scale multiplier based on quality preset
  let scale = 2.0; // High default
  if (options.quality === 'standard') scale = 1.5;
  if (options.quality === 'ultra') scale = 3.0;

  // We will build a new PDF document using jsPDF
  let doc: jsPDF | null = null;

  for (let i = 0; i < selectedPages.length; i++) {
    const pageInfo = selectedPages[i];
    if (onProgress) {
      onProgress(i + 1, selectedPages.length);
    }

    const { canvas, width, height } = await renderPageToCanvas(
      pdfDoc,
      pageInfo.pageNumber,
      scale,
      pageInfo.rotation
    );

    // Convert canvas dimensions back to PDF points (at scale 1.0, 1 point = 1/72 inch)
    const ptWidth = width / scale;
    const ptHeight = height / scale;

    const imgData = canvas.toDataURL(options.compress ? 'image/jpeg' : 'image/png', 0.92);

    const orientation = ptWidth > ptHeight ? 'landscape' : 'portrait';

    if (!doc) {
      doc = new jsPDF({
        orientation,
        unit: 'pt',
        format: [ptWidth, ptHeight],
        compress: options.compress,
      });
    } else {
      doc.addPage([ptWidth, ptHeight], orientation);
    }

    doc.addImage(imgData, options.compress ? 'JPEG' : 'PNG', 0, 0, ptWidth, ptHeight);
  }

  if (!doc) {
    throw new Error('Failed to generate PDF document.');
  }

  const pdfArrayBuffer = doc.output('arraybuffer');
  return new Blob([pdfArrayBuffer], { type: 'application/pdf' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

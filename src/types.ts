export interface PageInfo {
  pageIndex: number; // 0-based index
  pageNumber: number; // 1-based page number
  rotation: number; // 0, 90, 180, 270
  selected: boolean;
  previewUrl: string | null;
  width: number;
  height: number;
}

export type QualityPreset = 'standard' | 'high' | 'ultra';

export interface ExportOptions {
  quality: QualityPreset;
  filename: string;
  selectedPagesOnly: boolean;
  compress: boolean;
}

export interface PDFFileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  isEncrypted: boolean;
  isUnlocked: boolean;
  passwordRequired: boolean;
  passwordAttempt: string;
  errorMessage: string | null;
  numPages: number;
  pdfDoc: any | null; // pdfjsLib.PDFDocumentProxy
  arrayBuffer: ArrayBuffer | null;
  pages: PageInfo[];
  unlockedBlob: Blob | null;
  unlockedUrl: string | null;
}

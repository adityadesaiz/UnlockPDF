import React, { useState } from 'react';
import {
  Download,
  Printer,
  FileImage,
  Sparkles,
  CheckCircle,
  Sliders,
  FileText,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ExportOptions, PDFFileInfo, QualityPreset } from '../types';
import {
  createUnlockedPDFBlob,
  downloadBlob,
  renderPageToCanvas,
} from '../utils/pdfUtils';

interface DownloadPanelProps {
  fileInfo: PDFFileInfo;
}

export const DownloadPanel: React.FC<DownloadPanelProps> = ({ fileInfo }) => {
  const [options, setOptions] = useState<ExportOptions>({
    quality: 'high',
    filename: fileInfo.name.replace(/\.pdf$/i, '') + '_unlocked.pdf',
    selectedPagesOnly: false,
    compress: true,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(
    null
  );

  const selectedCount = fileInfo.pages.filter((p) => p.selected).length;
  const pageCountToExport = options.selectedPagesOnly
    ? selectedCount
    : fileInfo.pages.length;

  const handleDownloadPDF = async () => {
    if (!fileInfo.pdfDoc) return;
    setIsGenerating(true);
    setProgress({ current: 0, total: pageCountToExport });

    try {
      const blob = await createUnlockedPDFBlob(
        fileInfo.pdfDoc,
        fileInfo.pages,
        options,
        (current, total) => setProgress({ current, total })
      );

      downloadBlob(blob, options.filename);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore confetti errors if blocked
      }
    } catch (err: any) {
      alert(`Error generating PDF: ${err.message || String(err)}`);
    } finally {
      setIsGenerating(false);
      setProgress(null);
    }
  };

  const handlePrintPDF = async () => {
    if (!fileInfo.pdfDoc) return;
    setIsGenerating(true);
    try {
      const blob = await createUnlockedPDFBlob(
        fileInfo.pdfDoc,
        fileInfo.pages,
        options
      );
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.focus();
      }
    } catch (err: any) {
      alert(`Error preparing print job: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImages = async () => {
    if (!fileInfo.pdfDoc) return;
    setIsGenerating(true);
    const pagesToExport = options.selectedPagesOnly
      ? fileInfo.pages.filter((p) => p.selected)
      : fileInfo.pages;

    try {
      for (let i = 0; i < pagesToExport.length; i++) {
        const page = pagesToExport[i];
        const { canvas } = await renderPageToCanvas(
          fileInfo.pdfDoc,
          page.pageNumber,
          2.0,
          page.rotation
        );
        const dataUrl = canvas.toDataURL('image/png');

        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${options.filename.replace(/\.pdf$/i, '')}_page_${page.pageNumber}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (err: any) {
      alert(`Error exporting images: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm my-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-bold text-slate-900">
            Export & Download Options
          </h3>
        </div>
        <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
          Password Removed
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-5 text-xs">
        {/* Left Column: Filename & Page Range */}
        <div className="space-y-4">
          <div>
            <label htmlFor="unlocked-filename" className="block font-semibold text-slate-700 mb-1">
              Output Filename
            </label>
            <div className="relative">
              <input
                id="unlocked-filename"
                type="text"
                value={options.filename}
                onChange={(e) => setOptions({ ...options, filename: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Pages to Export
            </label>
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="page-export-mode"
                  checked={!options.selectedPagesOnly}
                  onChange={() => setOptions({ ...options, selectedPagesOnly: false })}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">
                  All Pages ({fileInfo.pages.length})
                </span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="page-export-mode"
                  checked={options.selectedPagesOnly}
                  onChange={() => setOptions({ ...options, selectedPagesOnly: true })}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">
                  Selected Pages ({selectedCount})
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Resolution & Quality */}
        <div className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Quality & Resolution Preset
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['standard', 'high', 'ultra'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setOptions({ ...options, quality: q })}
                  className={`py-2 px-2 rounded-xl border text-center font-semibold capitalize transition-all cursor-pointer ${
                    options.quality === q
                      ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <div>{q}</div>
                  <div className="text-[10px] font-normal text-slate-400 mt-0.5">
                    {q === 'standard' ? '150 DPI' : q === 'high' ? '200 DPI' : '300 DPI'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="compress-output"
              checked={options.compress}
              onChange={(e) => setOptions({ ...options, compress: e.target.checked })}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="compress-output" className="text-slate-700 font-medium cursor-pointer">
              Optimize file size with image compression
            </label>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {isGenerating && progress && (
        <div className="my-4 p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
          <div className="flex justify-between text-xs font-semibold text-blue-900">
            <span>Generating unlocked PDF document...</span>
            <span>
              {progress.current} of {progress.total} pages
            </span>
          </div>
          <div className="w-full bg-blue-200 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-200"
              style={{
                width: `${Math.round((progress.current / progress.total) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Main Action Buttons */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Output file has no passwords or encryption restrictions</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadImages}
            disabled={isGenerating}
            className="inline-flex items-center px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Download pages as PNG images"
          >
            <FileImage className="w-4 h-4 mr-1.5 text-slate-500" />
            Export PNG Images
          </button>

          <button
            type="button"
            onClick={handlePrintPDF}
            disabled={isGenerating}
            className="inline-flex items-center px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Print unlocked PDF"
          >
            <Printer className="w-4 h-4 mr-1.5 text-slate-500" />
            Print PDF
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={isGenerating || pageCountToExport === 0}
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 mr-2" />
            {isGenerating ? 'Processing...' : 'Download Unlocked PDF'}
          </button>
        </div>
      </div>
    </div>
  );
};

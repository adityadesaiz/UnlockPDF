import React, { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  RotateCw,
  Trash2,
  CheckSquare,
  Square,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid,
  FileText,
  ChevronLeft,
  ChevronRight,
  MoveUp,
  MoveDown,
  Sparkles,
} from 'lucide-react';
import { PDFFileInfo, PageInfo } from '../types';
import { renderPageToCanvas } from '../utils/pdfUtils';

interface PDFPreviewerProps {
  fileInfo: PDFFileInfo;
  onUpdatePages: (updatedPages: PageInfo[]) => void;
}

export const PDFPreviewer: React.FC<PDFPreviewerProps> = ({
  fileInfo,
  onUpdatePages,
}) => {
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<'grid' | 'single'>('grid');
  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isRenderingMain, setIsRenderingMain] = useState<boolean>(false);

  const pages = fileInfo.pages;
  const activePage = pages[activePageIndex] || pages[0];

  // Render main page canvas when active page or rotation/zoom changes
  useEffect(() => {
    let isCancelled = false;
    if (!fileInfo.pdfDoc || !activePage) return;

    const renderMainPage = async () => {
      setIsRenderingMain(true);
      try {
        const { canvas } = await renderPageToCanvas(
          fileInfo.pdfDoc,
          activePage.pageNumber,
          zoomLevel * 1.5,
          activePage.rotation
        );

        if (isCancelled || !mainCanvasRef.current) return;

        const targetCanvas = mainCanvasRef.current;
        targetCanvas.width = canvas.width;
        targetCanvas.height = canvas.height;

        const ctx = targetCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(canvas, 0, 0);
        }
      } catch (err) {
        console.error('Error rendering main canvas:', err);
      } finally {
        if (!isCancelled) setIsRenderingMain(false);
      }
    };

    renderMainPage();

    return () => {
      isCancelled = true;
    };
  }, [fileInfo.pdfDoc, activePageIndex, activePage?.rotation, zoomLevel]);

  // Page manipulation actions
  const toggleSelectPage = (index: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = pages.map((p, i) =>
      i === index ? { ...p, selected: !p.selected } : p
    );
    onUpdatePages(updated);
  };

  const selectAllPages = () => {
    const allSelected = pages.every((p) => p.selected);
    const updated = pages.map((p) => ({ ...p, selected: !allSelected }));
    onUpdatePages(updated);
  };

  const rotatePage = (index: number, direction: 'cw' | 'ccw', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = pages.map((p, i) => {
      if (i === index) {
        const delta = direction === 'cw' ? 90 : -90;
        let newRot = (p.rotation + delta) % 360;
        if (newRot < 0) newRot += 360;
        return { ...p, rotation: newRot };
      }
      return p;
    });
    onUpdatePages(updated);
  };

  const rotateSelectedPages = (direction: 'cw' | 'ccw') => {
    const delta = direction === 'cw' ? 90 : -90;
    const updated = pages.map((p) => {
      if (p.selected) {
        let newRot = (p.rotation + delta) % 360;
        if (newRot < 0) newRot += 360;
        return { ...p, rotation: newRot };
      }
      return p;
    });
    onUpdatePages(updated);
  };

  const deletePage = (index: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (pages.length <= 1) {
      alert('A PDF document must have at least one page.');
      return;
    }
    const updated = pages.filter((_, i) => i !== index);
    onUpdatePages(updated);
    if (activePageIndex >= updated.length) {
      setActivePageIndex(Math.max(0, updated.length - 1));
    }
  };

  const movePage = (fromIndex: number, toIndex: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (toIndex < 0 || toIndex >= pages.length) return;
    const updated = [...pages];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    onUpdatePages(updated);
    setActivePageIndex(toIndex);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden my-4">
      {/* Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Selection Stats & Select All */}
        <div className="flex items-center space-x-2">
          <button
            onClick={selectAllPages}
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition-colors cursor-pointer"
          >
            {selectedCount === pages.length ? (
              <CheckSquare className="w-3.5 h-3.5 text-blue-600 mr-1.5" />
            ) : (
              <Square className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
            )}
            {selectedCount === pages.length ? 'Deselect All' : 'Select All'}
          </button>
          <span className="text-slate-500 font-medium">
            {selectedCount} of {pages.length} pages included
          </span>
        </div>

        {/* Page Actions */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => rotateSelectedPages('ccw')}
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition-colors cursor-pointer"
            title="Rotate Selected Pages Left (90°)"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1 text-slate-600" />
            <span className="hidden sm:inline">Rotate 90° CCW</span>
          </button>
          <button
            onClick={() => rotateSelectedPages('cw')}
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition-colors cursor-pointer"
            title="Rotate Selected Pages Right (90°)"
          >
            <RotateCw className="w-3.5 h-3.5 mr-1 text-slate-600" />
            <span className="hidden sm:inline">Rotate 90° CW</span>
          </button>

          {/* View Mode Switcher */}
          <div className="h-4 w-px bg-slate-300 mx-1" />
          <div className="flex bg-slate-200/80 p-0.5 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Grid Thumbnail View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('single')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Single Page Full Preview"
            >
              <FileText className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content View */}
      {viewMode === 'grid' ? (
        /* Grid Thumbnail View */
        <div className="p-4 sm:p-6 bg-slate-100/60 min-h-[300px]">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {pages.map((page, index) => {
              const isActive = index === activePageIndex;
              return (
                <div
                  key={index}
                  onClick={() => setActivePageIndex(index)}
                  className={`group relative bg-white rounded-xl border-2 transition-all cursor-pointer overflow-hidden flex flex-col ${
                    isActive
                      ? 'border-blue-600 shadow-md ring-2 ring-blue-500/20'
                      : page.selected
                      ? 'border-slate-300 hover:border-blue-400 shadow-xs'
                      : 'border-slate-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  {/* Top Bar overlay on thumbnail */}
                  <div className="flex items-center justify-between p-2 bg-slate-50/90 border-b border-slate-100 text-xs z-10">
                    <button
                      onClick={(e) => toggleSelectPage(index, e)}
                      className="p-1 text-slate-500 hover:text-blue-600 cursor-pointer"
                      title={page.selected ? 'Exclude page' : 'Include page'}
                    >
                      {page.selected ? (
                        <CheckSquare className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <span className="font-semibold text-slate-700 text-xs">
                      Page {page.pageNumber}
                    </span>
                    <button
                      onClick={(e) => deletePage(index, e)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Remove Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Thumbnail Image Container */}
                  <div className="p-3 flex items-center justify-center min-h-[160px] bg-slate-50/50 relative">
                    {page.previewUrl ? (
                      <img
                        src={page.previewUrl}
                        alt={`Page ${page.pageNumber}`}
                        style={{
                          transform: `rotate(${page.rotation}deg)`,
                        }}
                        className="max-h-36 max-w-full object-contain rounded shadow-xs transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-24 h-32 bg-slate-200 animate-pulse rounded flex items-center justify-center text-slate-400 text-xs">
                        Loading...
                      </div>
                    )}

                    {page.rotation > 0 && (
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-mono">
                        {page.rotation}°
                      </span>
                    )}
                  </div>

                  {/* Thumbnail Action Overlay */}
                  <div className="p-2 border-t border-slate-100 flex items-center justify-between bg-white text-xs">
                    <div className="flex space-x-1">
                      <button
                        onClick={(e) => rotatePage(index, 'ccw', e)}
                        className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
                        title="Rotate Left"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => rotatePage(index, 'cw', e)}
                        className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
                        title="Rotate Right"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex space-x-1">
                      <button
                        onClick={(e) => movePage(index, index - 1, e)}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                        title="Move Page Up"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => movePage(index, index + 1, e)}
                        disabled={index === pages.length - 1}
                        className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                        title="Move Page Down"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Single Page Full Preview Mode */
        <div className="p-4 sm:p-6 bg-slate-100/80 flex flex-col items-center">
          {/* Zoom & Page Navigation */}
          <div className="mb-4 flex items-center space-x-4 bg-white px-4 py-2 rounded-xl shadow-xs border border-slate-200 text-xs">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setActivePageIndex(Math.max(0, activePageIndex - 1))}
                disabled={activePageIndex === 0}
                className="p-1 rounded hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-slate-800">
                Page {activePageIndex + 1} of {pages.length}
              </span>
              <button
                onClick={() =>
                  setActivePageIndex(Math.min(pages.length - 1, activePageIndex + 1))
                }
                disabled={activePageIndex === pages.length - 1}
                className="p-1 rounded hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="h-4 w-px bg-slate-200" />

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.25))}
                className="p-1 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-slate-600 text-xs w-12 text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel(Math.min(2.5, zoomLevel + 0.25))}
                className="p-1 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel(1.0)}
                className="p-1 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                title="Reset Zoom"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Canvas View Container */}
          <div className="relative border border-slate-300 shadow-lg rounded-xl bg-white overflow-auto max-w-full max-h-[600px] flex items-center justify-center p-2">
            {isRenderingMain && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                <div className="flex items-center space-x-2 text-blue-600 text-xs font-semibold">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Rendering Page...</span>
                </div>
              </div>
            )}
            <canvas ref={mainCanvasRef} className="max-w-full h-auto block rounded" />
          </div>
        </div>
      )}
    </div>
  );
};

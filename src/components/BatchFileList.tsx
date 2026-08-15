import React from 'react';
import { FileText, Lock, Unlock, Trash2, Plus, AlertCircle } from 'lucide-react';
import { PDFFileInfo } from '../types';
import { formatBytes } from '../utils/pdfUtils';

interface BatchFileListProps {
  files: PDFFileInfo[];
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onRemoveFile: (id: string) => void;
  onAddMoreFiles: () => void;
  onClearAll: () => void;
}

export const BatchFileList: React.FC<BatchFileListProps> = ({
  files,
  activeFileId,
  onSelectFile,
  onRemoveFile,
  onAddMoreFiles,
  onClearAll,
}) => {
  if (files.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs my-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Loaded PDF Documents ({files.length})
        </span>
        <div className="flex items-center space-x-2">
          <button
            onClick={onAddMoreFiles}
            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Files
          </button>
          <button
            onClick={onClearAll}
            className="text-xs text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {files.map((file) => {
          const isActive = file.id === activeFileId;
          return (
            <div
              key={file.id}
              onClick={() => onSelectFile(file.id)}
              className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all cursor-pointer ${
                isActive
                  ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600/30 shadow-2xs'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/40'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    file.isUnlocked
                      ? 'bg-emerald-100 text-emerald-700'
                      : file.passwordRequired
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {file.isUnlocked ? (
                    <Unlock className="w-4 h-4" />
                  ) : file.passwordRequired ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatBytes(file.size)} •{' '}
                    {file.isUnlocked
                      ? `${file.numPages} pages`
                      : 'Locked'}
                  </p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFile(file.id);
                }}
                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                title="Remove file"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

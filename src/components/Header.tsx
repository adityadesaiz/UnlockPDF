import React from 'react';
import { Lock, Unlock, ShieldCheck, FileCode, Sparkles } from 'lucide-react';

interface HeaderProps {
  onLoadSample: () => void;
  isProcessingSample: boolean;
  fileCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSample,
  isProcessingSample,
  fileCount,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Unlock className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                PDF Password Remover
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                100% Private & Local
              </span>
            </div>
            <p className="text-xs text-slate-5.00 text-slate-500 font-medium hidden sm:block">
              Remove PDF passwords, preview pages, rotate, reorder & download freely
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onLoadSample}
            disabled={isProcessingSample}
            className="inline-flex items-center px-3.5 py-2 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50 cursor-pointer"
            title="Try with a pre-configured sample document"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-600 animate-pulse" />
            {isProcessingSample ? 'Loading Demo...' : 'Try Demo File'}
          </button>

          {fileCount > 0 && (
            <span className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200">
              {fileCount} {fileCount === 1 ? 'file' : 'files'} loaded
            </span>
          )}
        </div>
      </div>
    </header>
  );
};

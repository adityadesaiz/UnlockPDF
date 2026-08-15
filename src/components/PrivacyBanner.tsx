import React from 'react';
import { ShieldCheck, Cpu, Lock, EyeOff } from 'lucide-react';

export const PrivacyBanner: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto my-8 bg-slate-900 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
      <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Client-Side Privacy Guarantee</span>
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            Your Sensitive PDFs Never Leave Your Computer
          </h3>
          <p className="text-xs text-slate-300 max-w-xl">
            Unlike online PDF converters that require uploading your documents to remote servers, our application decrypts and processes your PDF files locally inside your browser's WebAssembly/JavaScript engine.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center space-x-2.5">
            <Cpu className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <p className="font-semibold text-slate-200">Local Processing</p>
              <p className="text-[10px] text-slate-400">Zero cloud uploads</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center space-x-2.5">
            <EyeOff className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <p className="font-semibold text-slate-200">Zero Data Retention</p>
              <p className="text-[10px] text-slate-400">Memory auto-cleared</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

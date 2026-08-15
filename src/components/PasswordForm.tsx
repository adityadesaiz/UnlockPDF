import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, Lock, AlertCircle, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { PDFFileInfo } from '../types';

interface PasswordFormProps {
  fileInfo: PDFFileInfo;
  onUnlock: (password: string) => Promise<void>;
  isUnlocking: boolean;
  simulatedPasswordHint?: string;
}

export const PasswordForm: React.FC<PasswordFormProps> = ({
  fileInfo,
  onUnlock,
  isUnlocking,
  simulatedPasswordHint,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    await onUnlock(password);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden my-6">
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-5 text-white">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Password Protected PDF
              </h3>
              <p className="text-xs text-slate-300 font-medium truncate max-w-xs">
                {fileInfo.name}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {fileInfo.errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start space-x-3 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{fileInfo.errorMessage}</p>
              <p className="mt-0.5 text-rose-600">
                Ensure you enter the correct user password or owner password.
              </p>
            </div>
          </div>
        )}

        {simulatedPasswordHint && (
          <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <KeyRound className="w-4 h-4 text-amber-600" />
              <span>Demo File Password: <strong className="font-mono bg-amber-100 px-1.5 py-0.5 rounded text-amber-900">{simulatedPasswordHint}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => setPassword(simulatedPasswordHint)}
              className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline cursor-pointer"
            >
              Auto-fill
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pdf-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Enter PDF Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="pdf-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                required
                autoFocus
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 placeholder:text-slate-400 font-mono transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isUnlocking || !password.trim()}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isUnlocking ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Unlocking PDF...</span>
              </>
            ) : (
              <>
                <span>Decrypt & Unlock PDF</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 mr-1" />
            Password processed strictly in memory
          </span>
          <span className="text-slate-400">100% Secure</span>
        </div>
      </div>
    </div>
  );
};

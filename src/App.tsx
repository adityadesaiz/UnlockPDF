import React, { useState } from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { PasswordForm } from './components/PasswordForm';
import { PDFPreviewer } from './components/PDFPreviewer';
import { DownloadPanel } from './components/DownloadPanel';
import { BatchFileList } from './components/BatchFileList';
import { PrivacyBanner } from './components/PrivacyBanner';
import { PDFFileInfo, PageInfo } from './types';
import { loadPDF, renderPageThumbnail } from './utils/pdfUtils';
import { createSamplePDF } from './utils/samplePdf';

export default function App() {
  const [files, setFiles] = useState<PDFFileInfo[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [simulatedHint, setSimulatedHint] = useState<string | undefined>(undefined);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0] || null;

  // Process newly selected or dropped files
  const handleFilesSelected = async (selectedFiles: File[]) => {
    const newFileInfos: PDFFileInfo[] = [];

    for (const file of selectedFiles) {
      const fileId = Math.random().toString(36).substring(2, 9);
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadResult = await loadPDF(arrayBuffer);

        if (loadResult.isUnlocked && loadResult.pdfDoc) {
          // Generate page thumbnails
          const pages: PageInfo[] = [];
          for (let i = 1; i <= loadResult.numPages; i++) {
            const previewUrl = await renderPageThumbnail(loadResult.pdfDoc, i);
            pages.push({
              pageIndex: i - 1,
              pageNumber: i,
              rotation: 0,
              selected: true,
              previewUrl,
              width: 600,
              height: 800,
            });
          }

          newFileInfos.push({
            id: fileId,
            file,
            name: file.name,
            size: file.size,
            isEncrypted: false,
            isUnlocked: true,
            passwordRequired: false,
            passwordAttempt: '',
            errorMessage: null,
            numPages: loadResult.numPages,
            pdfDoc: loadResult.pdfDoc,
            arrayBuffer,
            pages,
            unlockedBlob: null,
            unlockedUrl: null,
          });
        } else {
          // Locked PDF
          newFileInfos.push({
            id: fileId,
            file,
            name: file.name,
            size: file.size,
            isEncrypted: true,
            isUnlocked: false,
            passwordRequired: true,
            passwordAttempt: '',
            errorMessage: loadResult.errorMessage,
            numPages: 0,
            pdfDoc: null,
            arrayBuffer,
            pages: [],
            unlockedBlob: null,
            unlockedUrl: null,
          });
        }
      } catch (err: any) {
        newFileInfos.push({
          id: fileId,
          file,
          name: file.name,
          size: file.size,
          isEncrypted: true,
          isUnlocked: false,
          passwordRequired: true,
          passwordAttempt: '',
          errorMessage: `Could not parse file: ${err.message || String(err)}`,
          numPages: 0,
          pdfDoc: null,
          arrayBuffer: null,
          pages: [],
          unlockedBlob: null,
          unlockedUrl: null,
        });
      }
    }

    setFiles((prev) => [...prev, ...newFileInfos]);
    if (newFileInfos.length > 0) {
      setActiveFileId(newFileInfos[0].id);
    }
  };

  // Attempt to unlock locked file with password
  const handleUnlockPassword = async (password: string) => {
    if (!activeFile || !activeFile.arrayBuffer) return;
    setIsUnlocking(true);

    try {
      const loadResult = await loadPDF(activeFile.arrayBuffer, password);

      if (loadResult.isUnlocked && loadResult.pdfDoc) {
        // Render thumbnails for unlocked PDF
        const pages: PageInfo[] = [];
        for (let i = 1; i <= loadResult.numPages; i++) {
          const previewUrl = await renderPageThumbnail(loadResult.pdfDoc, i);
          pages.push({
            pageIndex: i - 1,
            pageNumber: i,
            rotation: 0,
            selected: true,
            previewUrl,
            width: 600,
            height: 800,
          });
        }

        setFiles((prev) =>
          prev.map((f) =>
            f.id === activeFile.id
              ? {
                  ...f,
                  isUnlocked: true,
                  passwordRequired: false,
                  passwordAttempt: password,
                  errorMessage: null,
                  numPages: loadResult.numPages,
                  pdfDoc: loadResult.pdfDoc,
                  pages,
                }
              : f
          )
        );
      } else {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === activeFile.id
              ? {
                  ...f,
                  errorMessage: loadResult.errorMessage || 'Invalid password. Try again.',
                }
              : f
          )
        );
      }
    } catch (err: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === activeFile.id
            ? {
                ...f,
                errorMessage: `Unlock error: ${err.message || String(err)}`,
              }
            : f
        )
      );
    } finally {
      setIsUnlocking(false);
    }
  };

  // Update page order / rotation / selection for active file
  const handleUpdatePages = (updatedPages: PageInfo[]) => {
    if (!activeFile) return;
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFile.id ? { ...f, pages: updatedPages } : f))
    );
  };

  // Load sample demo file
  const handleLoadSample = async () => {
    setIsLoadingSample(true);
    try {
      const sample = await createSamplePDF();
      setSimulatedHint(sample.simulatedPassword);

      const fakeFile = new File([sample.arrayBuffer], sample.filename, {
        type: 'application/pdf',
      });

      const fileId = Math.random().toString(36).substring(2, 9);

      setFiles((prev) => [
        ...prev,
        {
          id: fileId,
          file: fakeFile,
          name: sample.filename,
          size: sample.arrayBuffer.byteLength,
          isEncrypted: true,
          isUnlocked: false,
          passwordRequired: true,
          passwordAttempt: '',
          errorMessage: 'This demo document requires password: demo123',
          numPages: 0,
          pdfDoc: null,
          arrayBuffer: sample.arrayBuffer,
          pages: [],
          unlockedBlob: null,
          unlockedUrl: null,
        },
      ]);

      setActiveFileId(fileId);
    } catch (err: any) {
      alert(`Could not create sample file: ${err.message}`);
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleRemoveFile = (id: string) => {
    const nextFiles = files.filter((f) => f.id !== id);
    setFiles(nextFiles);
    if (activeFileId === id) {
      setActiveFileId(nextFiles.length > 0 ? nextFiles[0].id : null);
    }
  };

  const handleClearAll = () => {
    setFiles([]);
    setActiveFileId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <Header
        onLoadSample={handleLoadSample}
        isProcessingSample={isLoadingSample}
        fileCount={files.length}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {files.length === 0 ? (
          /* Empty State: File Uploader */
          <div className="space-y-8">
            <div className="text-center space-y-3 pt-4 sm:pt-8 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Remove PDF Passwords Instantly
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-medium">
                Unlock password-protected PDF files, preview pages, rotate or reorder pages, and download a clean, password-free PDF document in seconds.
              </p>
            </div>

            <FileUploader
              onFilesSelected={handleFilesSelected}
              onLoadSample={handleLoadSample}
              isLoadingSample={isLoadingSample}
            />

            <PrivacyBanner />
          </div>
        ) : (
          /* Active Document Workspace */
          <div className="space-y-6">
            {/* Batch File Switcher */}
            <BatchFileList
              files={files}
              activeFileId={activeFileId}
              onSelectFile={(id) => setActiveFileId(id)}
              onRemoveFile={handleRemoveFile}
              onAddMoreFiles={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.pdf,application/pdf';
                input.multiple = true;
                input.onchange = (e: any) => {
                  if (e.target.files) {
                    handleFilesSelected(Array.from(e.target.files));
                  }
                };
                input.click();
              }}
              onClearAll={handleClearAll}
            />

            {activeFile && (
              <>
                {!activeFile.isUnlocked ? (
                  /* Locked PDF: Show Password Prompt */
                  <PasswordForm
                    fileInfo={activeFile}
                    onUnlock={handleUnlockPassword}
                    isUnlocking={isUnlocking}
                    simulatedPasswordHint={simulatedHint}
                  />
                ) : (
                  /* Unlocked PDF: Show Page Previewer & Download Controls */
                  <div className="space-y-6">
                    <PDFPreviewer
                      fileInfo={activeFile}
                      onUpdatePages={handleUpdatePages}
                    />

                    <DownloadPanel fileInfo={activeFile} />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            PDF Password Remover • 100% Client-Side Private Document Processing
          </p>
          <p className="text-slate-400">
            All files are processed in your browser memory and never uploaded to any server.
          </p>
        </div>
      </footer>
    </div>
  );
}

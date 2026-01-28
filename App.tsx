
import React, { useState, useCallback, useEffect } from 'react';
import { Upload, FilePlus, Download, RefreshCw, Sparkles, Layers, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { PDFFile, MergeStatus } from './types';
import { PDFFileItem } from './components/PDFFileItem';
import { mergePdfs, getPageCount } from './services/pdfService';
import { suggestMergedFileName, summarizeMergeContent } from './services/geminiService';

const App: React.FC = () => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [status, setStatus] = useState<MergeStatus>({ state: 'idle' });
  const [suggestedName, setSuggestedName] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Handle file selection
  const onFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const newFiles: PDFFile[] = [];
    for (let i = 0; i < e.target.files.length; i++) {
      const file = e.target.files[i];
      if (file.type !== 'application/pdf') continue;

      const pageCount = await getPageCount(file);
      newFiles.push({
        id: Math.random().toString(36).substring(7),
        file,
        name: file.name,
        size: file.size,
        pageCount
      });
    }

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  // Remove file from list
  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  // Move file up in order
  const moveUp = (index: number) => {
    if (index === 0) return;
    setFiles(prev => {
      const newFiles = [...prev];
      [newFiles[index - 1], newFiles[index]] = [newFiles[index], newFiles[index - 1]];
      return newFiles;
    });
  };

  // Move file down in order
  const moveDown = (index: number) => {
    if (index === files.length - 1) return;
    setFiles(prev => {
      const newFiles = [...prev];
      [newFiles[index + 1], newFiles[index]] = [newFiles[index], newFiles[index + 1]];
      return newFiles;
    });
  };

  // Trigger Gemini Analysis
  const analyzeFiles = useCallback(async () => {
    if (files.length === 0) return;
    setIsAnalyzing(true);
    const names = files.map(f => f.name);
    
    try {
      const [nameResult, summaryResult] = await Promise.all([
        suggestMergedFileName(names),
        summarizeMergeContent(names)
      ]);
      setSuggestedName(nameResult);
      setSummary(summaryResult);
    } catch (error) {
      console.error("AI Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [files]);

  // Effect to auto-analyze when files change significantly
  useEffect(() => {
    if (files.length >= 2) {
      const timer = setTimeout(() => {
        analyzeFiles();
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setSuggestedName('');
      setSummary('');
    }
  }, [files.length, analyzeFiles]);

  // Handle PDF Merging
  const handleMerge = async () => {
    if (files.length < 2) return;

    setStatus({ state: 'processing', message: 'Generating merged document...' });
    
    try {
      const mergedBytes = await mergePdfs(files.map(f => f.file));
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      setStatus({ 
        state: 'completed', 
        message: 'Successfully merged!', 
        downloadUrl: url 
      });
    } catch (error) {
      console.error('Merge failed:', error);
      setStatus({ 
        state: 'error', 
        message: 'Failed to merge files. One of the documents might be corrupted or password-protected.' 
      });
    }
  };

  const handleDownload = () => {
    if (!status.downloadUrl) return;
    const a = document.createElement('a');
    a.href = status.downloadUrl;
    a.download = `${suggestedName || 'merged_document'}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const reset = () => {
    setFiles([]);
    setStatus({ state: 'idle' });
    setSuggestedName('');
    setSummary('');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Layers size={18} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              PDFusion AI
            </h1>
          </div>
          {files.length > 0 && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Column: List and Upload */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                Document Queue 
                <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">
                  {files.length}
                </span>
              </h2>
              
              <label className="cursor-pointer group">
                <input 
                  type="file" 
                  multiple 
                  accept=".pdf" 
                  onChange={onFileChange} 
                  className="hidden" 
                />
                <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  <FilePlus size={18} />
                  <span>Add Files</span>
                </div>
              </label>
            </div>

            {files.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center bg-white/50 hover:bg-white hover:border-indigo-200 transition-all">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 group-hover:text-indigo-400 transition-colors">
                  <Upload size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-800">Upload your PDF files</h3>
                <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                  Select two or more PDF documents to merge them into a single file.
                </p>
                <label className="mt-6 inline-block cursor-pointer">
                  <input 
                    type="file" 
                    multiple 
                    accept=".pdf" 
                    onChange={onFileChange} 
                    className="hidden" 
                  />
                  <span className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium shadow-md hover:bg-indigo-700 transition-colors">
                    Choose PDF Files
                  </span>
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                {files.map((file, idx) => (
                  <PDFFileItem 
                    key={file.id} 
                    item={file} 
                    index={idx} 
                    total={files.length}
                    onRemove={removeFile}
                    onMoveUp={moveUp}
                    onMoveDown={moveDown}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: AI Insights & Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-hidden relative">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={18} className="text-amber-500 fill-amber-500" />
                <h3 className="font-semibold text-slate-800">AI Insights</h3>
              </div>

              {files.length < 2 ? (
                <div className="text-sm text-slate-400 py-4 italic">
                  Add at least 2 files to see AI-generated insights and naming suggestions.
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Suggested Name</label>
                    {isAnalyzing ? (
                      <div className="h-6 w-32 bg-slate-100 animate-pulse rounded mt-1"></div>
                    ) : (
                      <p className="text-sm font-medium text-slate-700 mt-1">
                        {suggestedName || 'Generating...'}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Content Summary</label>
                    {isAnalyzing ? (
                      <div className="space-y-2 mt-2">
                        <div className="h-4 w-full bg-slate-100 animate-pulse rounded"></div>
                        <div className="h-4 w-3/4 bg-slate-100 animate-pulse rounded"></div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {summary || 'Merging your documents into a professional portfolio...'}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Layers size={18} />
                Actions
              </h3>
              <p className="text-indigo-100 text-sm mb-6">
                Merging {files.length} files will combine {files.reduce((acc, f) => acc + (f.pageCount || 0), 0)} pages.
              </p>

              <button
                disabled={files.length < 2 || status.state === 'processing'}
                onClick={handleMerge}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  files.length < 2 || status.state === 'processing'
                    ? 'bg-indigo-500/50 text-indigo-200 cursor-not-allowed'
                    : 'bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg shadow-black/10 active:scale-95'
                }`}
              >
                {status.state === 'processing' ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    <span>Merging...</span>
                  </>
                ) : (
                  <>
                    <Layers size={20} />
                    <span>Merge PDFs</span>
                  </>
                )}
              </button>
            </div>

            {/* Status Feedback */}
            {status.state === 'completed' && (
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-3 text-emerald-700 mb-4">
                  <CheckCircle2 size={20} />
                  <span className="font-semibold">{status.message}</span>
                </div>
                <button
                  onClick={handleDownload}
                  className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-md active:scale-95"
                >
                  <Download size={18} />
                  Download Result
                </button>
              </div>
            )}

            {status.state === 'error' && (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-red-700 flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5" />
                <p className="text-sm font-medium">{status.message}</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Persistent Info Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 py-3 px-6 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Info size={14} /> 
              Private: Your files never leave your browser
            </span>
            <span className="hidden sm:inline flex items-center gap-1">
              <Sparkles size={14} /> 
              Powered by Gemini 3 Flash
            </span>
          </div>
          <div>
            &copy; 2024 PDFusion AI
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

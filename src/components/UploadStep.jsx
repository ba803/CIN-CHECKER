import { useRef, useState } from 'react';
import { SAMPLE_DATA } from '../constants/rocCodes.js';

export default function UploadStep({
  rawText,
  setRawText,
  sourceName,
  setSourceName,
  onNext,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const lineCount = rawText
    .split('\n')
    .filter((l) => l.trim() !== '').length;

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result || '';
      setRawText(content);
      setSourceName(file.name);
      setUploadedFile({
        name: file.name,
        sizeKb: (file.size / 1024).toFixed(1),
      });
      showToast(`Loaded "${file.name}".`, 'success');
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    setRawText('');
    setSourceName('Manual Entry');
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLoadSample = () => {
    setRawText(SAMPLE_DATA);
    setSourceName('sample_cin_llpin_batch.csv');
    setUploadedFile(null);
    setActiveTab('paste');
    showToast('Sample dataset loaded.', 'success');
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Upload or Enter CIN / LLPIN Numbers</h1>
            <p className="text-sm text-[#64748B] mt-0.5">
              Upload a <span className="font-medium text-[#334155]">.csv</span> or{' '}
              <span className="font-medium text-[#334155]">.txt</span> file, or paste multiple numbers to validate their structure and decode entity details.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] transition flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-[#1D4ED8]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Load Sample Data
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 sm:px-6 pt-4 border-b border-[#E2E8F0] flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-3 text-sm border-b-2 transition cursor-pointer ${
              activeTab === 'upload'
                ? 'font-semibold border-[#1D4ED8] text-[#1D4ED8]'
                : 'font-medium border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Upload File (.CSV / .TXT)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`pb-3 text-sm border-b-2 transition cursor-pointer ${
              activeTab === 'paste'
                ? 'font-semibold border-[#1D4ED8] text-[#1D4ED8]'
                : 'font-medium border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Paste or Type Numbers
          </button>
        </div>

        {/* Upload Panel */}
        {activeTab === 'upload' ? (
          <div className="p-5 sm:p-6">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
              }}
              className={`border border-dashed rounded-lg transition p-8 sm:p-12 text-center cursor-pointer ${
                isDragging
                  ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                  : 'border-[#94A3B8] bg-[#F8FAFC] hover:bg-[#EFF6FF]/40 hover:border-[#1D4ED8]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) handleFile(e.target.files[0]);
                }}
              />
              <div className="w-12 h-12 rounded-lg bg-white border border-[#CBD5E1] mx-auto flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-[#1D4ED8]" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-[#0F172A]">Drag &amp; drop your CSV or TXT file here</p>
              <p className="text-xs text-[#64748B] mt-1">
                or <span className="text-[#1D4ED8] font-medium underline underline-offset-2">browse from your computer</span>
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-3">
                Supports single-column lists, comma-separated values, or multi-column CSV files
              </p>
            </div>

            {uploadedFile && (
              <div className="mt-4 border border-[#CBD5E1] rounded-lg bg-white p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{uploadedFile.name}</p>
                    <p className="text-xs text-[#64748B]">{uploadedFile.sizeKb} KB &bull; Ready to preview</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#CBD5E1] text-[#64748B] hover:text-[#DC2626] hover:border-[#FCA5A5] hover:bg-[#FEF2F2] transition cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="pasteTextarea" className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Enter one CIN/LLPIN per line or comma-separated
              </label>
              <button
                type="button"
                onClick={() => {
                  setRawText('');
                  setSourceName('Manual Entry');
                }}
                className="text-xs text-[#64748B] hover:text-[#DC2626] font-medium cursor-pointer"
              >
                Clear
              </button>
            </div>
            <textarea
              id="pasteTextarea"
              rows={8}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (!sourceName || sourceName === 'sample_cin_llpin_batch.csv') {
                  setSourceName('Manual Entry');
                }
              }}
              placeholder={`U72900KA2021PTC148520\nL17110MH1973PLC019786\nU74999TN2019FTC131245\nAAB-1234\nAAC-5678\nL99999XX2025PLC000001\nINVALID123`}
              className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none p-3.5 text-sm code-font text-[#0F172A] resize-y"
            />
            <div className="mt-2.5 flex items-center justify-between text-xs text-[#64748B]">
              <span>
                {lineCount} {lineCount === 1 ? 'line' : 'lines'} detected
              </span>
              <span>
                Example CSV supported: <span className="code-font text-[#334155]">CIN / LLPIN, Company Name</span>
              </span>
            </div>
          </div>
        )}

        {/* Step 1 Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-t border-[#CBD5E1] flex items-center justify-between">
          <span className="text-xs text-[#64748B]">Step 1 of 3 &middot; Validation runs locally in your browser</span>
          <button
            type="button"
            onClick={onNext}
            className="px-4 py-2 text-sm font-medium rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            Next: Sheet Selection
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

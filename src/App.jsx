import { useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Stepper from './components/Stepper.jsx';
import UploadStep from './components/UploadStep.jsx';
import PreviewStep from './components/PreviewStep.jsx';
import ReviewStep from './components/ReviewStep.jsx';
import DetailDrawer from './components/DetailDrawer.jsx';
import {
  autoDetectHeader,
  buildEntriesDataset,
  detectColumnMappings,
  parseRawText,
} from './utils/csvParser.js';

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);
  const [sourceName, setSourceName] = useState('Manual Entry');
  const [rawText, setRawText] = useState('');
  const [delimiter, setDelimiter] = useState('auto');
  const [hasHeader, setHasHeader] = useState(true);
  const [entries, setEntries] = useState([]);
  const [activeDrawerRow, setActiveDrawerRow] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  };

  const parsed = useMemo(() => parseRawText(rawText, delimiter), [rawText, delimiter]);

  const goToStep = (stepNum) => {
    setCurrentStep(stepNum);
    setMaxVisitedStep((prev) => Math.max(prev, stepNum));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep1Next = () => {
    if (!rawText.trim()) {
      showToast('Please upload a CSV/TXT file, paste numbers, or load sample data.', 'error');
      return;
    }
    const { rows } = parseRawText(rawText, delimiter);
    setHasHeader(autoDetectHeader(rows));
    goToStep(2);
  };

  const handleStep2Next = () => {
    const mappings = detectColumnMappings(parsed.rows, hasHeader);
    const dataset = buildEntriesDataset(parsed.rows, hasHeader, mappings);
    setEntries(dataset);
    goToStep(3);
  };

  const toastStyles =
    toast?.type === 'error'
      ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]'
      : toast?.type === 'success'
      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
      : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]';

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        <Stepper
          currentStep={currentStep}
          maxVisitedStep={maxVisitedStep}
          onStepClick={goToStep}
        />

        {toast && (
          <div className={`rounded-lg border px-4 py-2 text-xs font-medium flex items-center justify-between gap-3 ${toastStyles}`}>
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {currentStep === 1 && (
          <UploadStep
            rawText={rawText}
            setRawText={setRawText}
            sourceName={sourceName}
            setSourceName={setSourceName}
            onNext={handleStep1Next}
            showToast={showToast}
          />
        )}

        {currentStep === 2 && (
          <PreviewStep
            sourceName={sourceName}
            parsedRows={parsed.rows}
            emptyCount={parsed.emptyCount}
            maxCols={parsed.maxCols}
            hasHeader={hasHeader}
            setHasHeader={setHasHeader}
            delimiter={delimiter}
            setDelimiter={setDelimiter}
            onBack={() => goToStep(1)}
            onNext={handleStep2Next}
          />
        )}

        {currentStep === 3 && (
          <ReviewStep
            entries={entries}
            setEntries={setEntries}
            onBack={() => goToStep(2)}
            onInspectRow={setActiveDrawerRow}
            showToast={showToast}
          />
        )}
      </main>

      <DetailDrawer
        row={activeDrawerRow}
        onClose={() => setActiveDrawerRow(null)}
        showToast={showToast}
      />
    </div>
  );
}

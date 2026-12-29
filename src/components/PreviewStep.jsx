export default function PreviewStep({
  sourceName,
  parsedRows,
  emptyCount,
  maxCols,
  hasHeader,
  setHasHeader,
  delimiter,
  setDelimiter,
  onBack,
  onNext,
}) {
  const startIdx = hasHeader ? 1 : 0;
  const previewRows = parsedRows.slice(startIdx, startIdx + 15);

  return (
    <section className="flex flex-col gap-4">
      <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Sheet Selection &amp; Preview</h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              Verify how your input lines and columns were parsed before reviewing entries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasHeader}
                onChange={(e) => setHasHeader(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#1D4ED8] rounded"
              />
              <span className="text-xs font-medium text-[#0F172A]">Row 1 is header</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="delimiterSelect" className="text-xs font-medium text-[#64748B]">
                Delimiter:
              </label>
              <select
                id="delimiterSelect"
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value)}
                className="text-xs font-medium border border-[#CBD5E1] rounded-md px-2.5 py-1.5 bg-white text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="auto">Auto-detect</option>
                <option value="comma">Comma (,)</option>
                <option value="newline">Newline only</option>
                <option value="tab">Tab (\t)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Source Metadata Strip */}
        <div className="px-5 sm:px-6 py-3 bg-[#F8FAFC] border-b border-[#CBD5E1] grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-[#64748B]">Source</p>
            <p className="text-sm font-semibold text-[#0F172A] truncate">{sourceName}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-[#64748B]">Rows Detected</p>
            <p className="text-sm font-semibold text-[#0F172A]">{parsedRows.length}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-[#64748B]">Columns Detected</p>
            <p className="text-sm font-semibold text-[#0F172A]">{maxCols}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-[#64748B]">Empty Lines Ignored</p>
            <p className="text-sm font-semibold text-[#0F172A]">{emptyCount}</p>
          </div>
        </div>

        {/* Raw Preview Table */}
        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="table-sticky-header border-b border-[#CBD5E1] text-xs font-semibold text-[#475569]">
              <tr>
                <th className="px-4 py-2.5 border-r border-[#E2E8F0] w-12 text-center">#</th>
                {Array.from({ length: maxCols }, (_, i) => {
                  const colLabel =
                    hasHeader && parsedRows[0] && parsedRows[0][i]
                      ? parsedRows[0][i]
                      : `Column ${i + 1}`;
                  return (
                    <th key={i} className="px-4 py-2.5 border-r border-[#E2E8F0]">
                      {colLabel}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {previewRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2 text-center text-xs text-[#64748B] border-r border-[#E2E8F0]">
                    {rIdx + 1}
                  </td>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2 border-r border-[#E2E8F0] text-xs code-font text-[#0F172A]">
                      {cell ? cell : <span className="italic text-[#94A3B8]">empty</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Step 2 Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-t border-[#CBD5E1] flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-sm font-medium rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition flex items-center gap-1.5 cursor-pointer"
          >
            &larr; Back
          </button>
          <button
            type="button"
            onClick={onNext}
            className="px-4 py-2 text-sm font-medium rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            Next: Review Entries
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

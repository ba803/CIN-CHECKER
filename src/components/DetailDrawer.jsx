import { copyTextToClipboard } from '../utils/exporters.js';

export default function DetailDrawer({ row, onClose, showToast }) {
  if (!row) return null;

  const hasRefName = row.refName && row.refName !== 'null';
  const hasRefNote = row.refNote && row.refNote !== 'null';

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#0F172A]/25 transition-opacity"
      />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-white border-l border-[#CBD5E1] flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-[#CBD5E1] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Structural Breakdown</p>
            <h3 className="text-base font-semibold code-font text-[#0F172A] mt-0.5">
              {row.displayCode}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md border border-[#CBD5E1] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {row.parts?.kind === 'CIN' ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                CIN Segment Breakdown (21 Chars)
              </p>
              <div className="border border-[#CBD5E1] rounded-lg divide-y divide-[#E2E8F0] text-xs">
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Listing Status</span>
                  <span className="font-medium text-[#0F172A]">
                    <span className="code-font px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] mr-1">
                      {row.parts.listing}
                    </span>
                    {row.parts.listing === 'L' ? 'Listed' : 'Unlisted'}
                  </span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Industry Code (NIC)</span>
                  <span className="code-font font-medium text-[#0F172A]">{row.parts.nic}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">State / ROC</span>
                  <span className="font-medium text-[#0F172A]">
                    <span className="code-font px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] mr-1">
                      {row.parts.stateCode}
                    </span>
                    {row.parts.stateName}
                  </span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Incorporation Year</span>
                  <span className="code-font font-medium text-[#0F172A]">{row.parts.yearStr}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Ownership Class</span>
                  <span className="font-medium text-[#0F172A]">
                    <span className="code-font px-1.5 py-0.5 rounded bg-[#F3E8FF] text-[#7E22CE] mr-1">
                      {row.parts.classCode}
                    </span>
                    {row.parts.className}
                  </span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Registration No.</span>
                  <span className="code-font font-medium text-[#0F172A]">{row.parts.regNo}</span>
                </div>
              </div>
            </div>
          ) : row.parts?.kind === 'LLPIN' ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                LLPIN Segment Breakdown (7 Chars)
              </p>
              <div className="border border-[#CBD5E1] rounded-lg divide-y divide-[#E2E8F0] text-xs">
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Prefix Letters</span>
                  <span className="code-font px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] font-semibold">
                    {row.parts.letters}
                  </span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Numeric Sequence</span>
                  <span className="code-font font-medium text-[#0F172A]">{row.parts.digits}</span>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-[#64748B]">Normalized Display</span>
                  <span className="code-font font-semibold text-[#0F172A]">{row.displayCode}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-[#CBD5E1] rounded-lg p-3.5 bg-[#F8FAFC] text-xs text-[#64748B]">
              No structural segment breakdown available for this entry.
            </div>
          )}

          {(hasRefName || hasRefNote) && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Imported Reference Info
              </p>
              <div className="border border-[#CBD5E1] rounded-lg divide-y divide-[#E2E8F0] text-xs">
                {hasRefName && (
                  <div className="flex justify-between px-3.5 py-2.5">
                    <span className="text-[#64748B]">Reference Name</span>
                    <span className="font-medium text-[#0F172A]">{row.refName}</span>
                  </div>
                )}
                {hasRefNote && (
                  <div className="flex justify-between px-3.5 py-2.5">
                    <span className="text-[#64748B]">Note</span>
                    <span className="text-[#334155]">{row.refNote}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          <p className="text-[11px] text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
            Decoded from official MCA numbering structure locally in your browser. Live master data (company name, active status, directors) requires querying MCA directly.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#CBD5E1] flex items-center justify-between gap-2">
          {row.parts ? (
            <a
              href="https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] transition"
            >
              Verify on MCA Portal &rarr;
            </a>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={async () => {
              await copyTextToClipboard(row.displayCode);
              showToast(`Copied "${row.displayCode}".`, 'success');
            }}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Copy Code
          </button>
        </div>
      </aside>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { COLUMN_DEFS } from '../constants/rocCodes.js';
import { getRowIssues, normalizeNull, parseEntry } from '../utils/cinParser.js';
import {
  copyTableToClipboard,
  exportToCsv,
  exportToExcel,
  exportToJson,
  exportToTsv,
} from '../utils/exporters.js';

export default function ReviewStep({
  entries,
  setEntries,
  onBack,
  onInspectRow,
  showToast,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEntity, setFilterEntity] = useState('all');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [columnOrder, setColumnOrder] = useState(COLUMN_DEFS.map((c) => c.key));
  const [visibleCols, setVisibleCols] = useState(() =>
    COLUMN_DEFS.reduce((acc, c) => ({ ...acc, [c.colId]: true }), {})
  );
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  const [draggedKey, setDraggedKey] = useState(null);
  const [dragOverKey, setDragOverKey] = useState(null);

  const [editingCell, setEditingCell] = useState(null); // { rowIndex, field }
  const [editValue, setEditValue] = useState('');

  const [colsOpen, setColsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const colsRef = useRef(null);
  const exportRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (colsRef.current && !colsRef.current.contains(e.target)) setColsOpen(false);
      if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const orderedVisibleCols = useMemo(
    () =>
      columnOrder
        .map((key) => COLUMN_DEFS.find((c) => c.key === key))
        .filter((def) => def && visibleCols[def.colId]),
    [columnOrder, visibleCols]
  );

  const exportCols = orderedVisibleCols.length > 0 ? orderedVisibleCols : COLUMN_DEFS;

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = entries.filter((r) => {
      if (filterEntity !== 'all' && r.entityType !== filterEntity) return false;
      if (q) {
        const hay = `${r.displayCode} ${r.entityType} ${r.listingStatus} ${r.state} ${r.incorpYear} ${r.classification} ${r.refName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortCol) {
      const dir = sortDir === 'asc' ? 1 : -1;
      list = [...list].sort((a, b) => {
        const av = String(a[sortCol] ?? '').toLowerCase();
        const bv = String(b[sortCol] ?? '').toLowerCase();
        if (av === 'null' && bv !== 'null') return 1;
        if (bv === 'null' && av !== 'null') return -1;
        return av.localeCompare(bv, undefined, { numeric: true }) * dir;
      });
    }

    return list;
  }, [entries, searchQuery, filterEntity, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * rowsPerPage;
  const pageRows = filteredAndSorted.slice(start, start + rowsPerPage);

  const toggleSort = (colKey) => {
    if (sortCol === colKey) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortCol(null);
        setSortDir('asc');
      }
    } else {
      setSortCol(colKey);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const handleDrop = (targetKey) => {
    if (!draggedKey || draggedKey === targetKey) {
      setDraggedKey(null);
      setDragOverKey(null);
      return;
    }
    setColumnOrder((prev) => {
      const next = [...prev];
      const fromIdx = next.indexOf(draggedKey);
      const toIdx = next.indexOf(targetKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      next.splice(fromIdx, 1);
      next.splice(toIdx, 0, draggedKey);
      return next;
    });
    setDraggedKey(null);
    setDragOverKey(null);
  };

  const startEdit = (row, field) => {
    setEditingCell({ rowIndex: row.index, field });
    setEditValue(row[field] === 'null' ? '' : row[field]);
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const { rowIndex, field } = editingCell;
    setEntries((prev) =>
      prev.map((row) => {
        if (row.index !== rowIndex) return row;
        if (field === 'displayCode') {
          return { ...row, ...parseEntry(editValue, row.refName, row.refNote) };
        }
        return { ...row, [field]: normalizeNull(editValue) };
      })
    );
    setEditingCell(null);
  };

  const validEntries = useMemo(
    () =>
      entries
        .filter((row) => !getRowIssues(row).isBad)
        .map((row, idx) => ({ ...row, index: idx + 1 })),
    [entries]
  );
  const invalidCount = entries.length - validEntries.length;

  const handleExport = (fmt) => {
    setExportOpen(false);
    if (validEntries.length === 0) {
      showToast('No valid entries to export (all rows are invalid).', 'error');
      return;
    }

    const suffix =
      invalidCount > 0
        ? ` (${invalidCount} invalid excluded)`
        : '';

    if (fmt === 'csv') {
      exportToCsv(validEntries, exportCols);
      showToast(`Exported ${validEntries.length} valid entries as CSV${suffix}.`, 'success');
    } else if (fmt === 'excel') {
      exportToExcel(validEntries, exportCols);
      showToast(`Exported ${validEntries.length} valid entries as Excel${suffix}.`, 'success');
    } else if (fmt === 'json') {
      exportToJson(validEntries, exportCols);
      showToast(`Exported ${validEntries.length} valid entries as JSON${suffix}.`, 'success');
    } else if (fmt === 'tsv') {
      exportToTsv(validEntries, exportCols);
      showToast(`Exported ${validEntries.length} valid entries as TSV${suffix}.`, 'success');
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#CBD5E1] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <svg className="w-4 h-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search rows..."
                className="pl-8 pr-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white focus:outline-none focus:border-[#1D4ED8] w-48 sm:w-56"
              />
            </div>

            {/* Entity Type Filter */}
            <select
              value={filterEntity}
              onChange={(e) => {
                setFilterEntity(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs font-medium border border-[#CBD5E1] rounded-md px-2.5 py-2 bg-white text-[#334155] focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="all">Filter: All Types</option>
              <option value="Company (CIN)">Company (CIN)</option>
              <option value="LLP (LLPIN)">LLP (LLPIN)</option>
              <option value="null">null</option>
            </select>

            {/* Columns Toggle */}
            <div className="relative" ref={colsRef}>
              <button
                type="button"
                onClick={() => setColsOpen((o) => !o)}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC] transition flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#64748B]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                </svg>
                Columns
              </button>
              {colsOpen && (
                <div className="absolute left-0 mt-1.5 w-52 bg-white border border-[#CBD5E1] rounded-lg shadow-sm py-2 px-3 z-20 text-xs space-y-2">
                  {columnOrder.map((key) => {
                    const def = COLUMN_DEFS.find((c) => c.key === key);
                    if (!def) return null;
                    return (
                      <label key={def.colId} className="flex items-center gap-2 cursor-pointer text-[#334155]">
                        <input
                          type="checkbox"
                          checked={!!visibleCols[def.colId]}
                          onChange={(e) =>
                            setVisibleCols((prev) => ({ ...prev, [def.colId]: e.target.checked }))
                          }
                          className="accent-[#1D4ED8]"
                        />
                        {def.label}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-[#64748B]">
            <span>
              {filteredAndSorted.length === 0
                ? 'Showing 0 of 0 entries'
                : `Showing ${start + 1}–${Math.min(start + rowsPerPage, filteredAndSorted.length)} of ${filteredAndSorted.length} entries`}
            </span>
            <div className="flex items-center gap-1.5">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-[#CBD5E1] rounded-md px-2 py-1 bg-white text-[#0F172A] font-medium focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto scroll-smooth">
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-xs font-semibold text-[#475569]">
              <tr>
                <th className="px-3.5 py-2.5 border-r border-[#E2E8F0] w-12 text-center">#</th>
                {orderedVisibleCols.map((def, idx) => {
                  const isLast = idx === orderedVisibleCols.length - 1;
                  const indicator =
                    sortCol === def.sortKey ? (sortDir === 'asc' ? '▲' : '▼') : '↕';
                  const indicatorCls = sortCol === def.sortKey ? 'text-[#1D4ED8]' : 'text-[#94A3B8]';

                  return (
                    <th
                      key={def.key}
                      draggable
                      onDragStart={() => setDraggedKey(def.key)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (draggedKey && draggedKey !== def.key) setDragOverKey(def.key);
                      }}
                      onDragLeave={() => setDragOverKey(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDrop(def.key);
                      }}
                      onDragEnd={() => {
                        setDraggedKey(null);
                        setDragOverKey(null);
                      }}
                      className={`px-3.5 py-2.5 ${isLast ? '' : 'border-r border-[#E2E8F0]'} select-none transition cursor-grab active:cursor-grabbing hover:bg-[#F1F5F9] ${
                        draggedKey === def.key ? 'dragging' : ''
                      } ${dragOverKey === def.key ? 'drag-over' : ''}`}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-[#94A3B8] text-xs leading-none" title="Drag to reorder column">
                          ⋮⋮
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSort(def.sortKey)}
                          className="inline-flex items-center gap-1 font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                        >
                          <span>{def.label}</span>
                          <span className={`text-[10px] ${indicatorCls}`}>{indicator}</span>
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={orderedVisibleCols.length + 1} className="px-6 py-10 text-center text-sm text-[#64748B]">
                    No entries match your current filter.
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => {
                  const issues = getRowIssues(row);
                  const rowCls = issues.isBad
                    ? 'bg-[#FEF2F2] hover:bg-[#FEE2E2]/80 transition'
                    : 'hover:bg-[#F8FAFC] transition';

                  return (
                  <tr key={row.index} className={rowCls}>
                    <td
                      onClick={() => onInspectRow(row)}
                      title={issues.isBad ? 'Invalid entry — view structural breakdown' : 'View structural breakdown'}
                      className={`px-3.5 py-2.5 border-r border-[#E2E8F0] text-center text-xs font-medium hover:underline cursor-pointer ${
                        issues.isBad
                          ? 'text-[#B91C1C] border-l-3 border-l-[#DC2626]'
                          : 'text-[#1D4ED8]'
                      }`}
                    >
                      {row.index}
                    </td>
                    {orderedVisibleCols.map((def, idx) => {
                      const isLast = idx === orderedVisibleCols.length - 1;
                      const isEditing =
                        editingCell?.rowIndex === row.index && editingCell?.field === def.key;
                      const val = normalizeNull(row[def.key]);
                      const isBadCell =
                        (def.key === 'displayCode' && issues.badCode) ||
                        (def.key === 'state' && issues.badState) ||
                        (def.key === 'classification' && issues.badClass) ||
                        (def.key === 'incorpYear' && issues.badYear);

                      return (
                        <td
                          key={def.key}
                          onClick={() => !isEditing && startEdit(row, def.key)}
                          title="Click to edit"
                          className={`px-3.5 py-2.5 ${isLast ? '' : 'border-r border-[#E2E8F0]'} ${
                            def.isCode ? 'code-font font-medium' : ''
                          } text-xs whitespace-nowrap cursor-text ${
                            issues.isBad ? 'hover:bg-[#FECACA]/50' : 'hover:bg-[#EFF6FF]/60'
                          }`}
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              autoFocus
                              value={editValue}
                              placeholder="null"
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={commitEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitEdit();
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setEditingCell(null);
                                }
                              }}
                              className={`w-full min-w-[90px] px-1.5 py-0.5 text-xs border border-[#1D4ED8] rounded bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 ${
                                def.isCode ? 'code-font' : ''
                              }`}
                            />
                          ) : val === 'null' ? (
                            <span className={`italic ${issues.isBad ? 'text-[#DC2626]/70' : 'text-[#94A3B8]'}`}>
                              null
                            </span>
                          ) : (
                            <span
                              className={
                                isBadCell
                                  ? 'text-[#B91C1C] font-semibold'
                                  : issues.isBad
                                  ? 'text-[#991B1B]'
                                  : def.isCode
                                  ? 'text-[#0F172A]'
                                  : 'text-[#334155]'
                              }
                            >
                              {val}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-[#E2E8F0] bg-white flex items-center justify-between text-xs text-[#64748B]">
          <span>Click any cell to edit inline &middot; Click row # to inspect breakdown</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Prev
            </button>
            <span className="px-2 font-medium text-[#334155]">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

        {/* Step 3 Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-t border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-medium rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              &larr; Back
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 justify-end">
            <button
              type="button"
              onClick={async () => {
                if (validEntries.length === 0) {
                  showToast('No valid entries to copy (all rows are invalid).', 'error');
                  return;
                }
                await copyTableToClipboard(validEntries, exportCols);
                showToast(
                  `Copied ${validEntries.length} valid entries${invalidCount > 0 ? ` (${invalidCount} invalid excluded)` : ''}!`,
                  'success'
                );
              }}
              className="px-3.5 py-2 text-sm font-medium rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4 text-[#475569]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Valid
            </button>

            <div className="relative" ref={exportRef}>
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="px-4 py-2 text-sm font-medium rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                </svg>
                Export valid ({validEntries.length})
                <svg className="w-3.5 h-3.5 ml-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {exportOpen && (
                <div className="absolute right-0 bottom-full mb-1.5 w-48 bg-white border border-[#CBD5E1] rounded-lg shadow-md py-1.5 z-30 text-xs">
                  {[
                    { id: 'csv', label: 'CSV', ext: '.csv' },
                    { id: 'excel', label: 'Excel (SheetJS)', ext: '.xlsx' },
                    { id: 'json', label: 'JSON', ext: '.json' },
                    { id: 'tsv', label: 'TSV', ext: '.tsv' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleExport(opt.id)}
                      className="w-full flex items-center justify-between px-3.5 py-2 text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition cursor-pointer"
                    >
                      <span className="font-medium">{opt.label}</span>
                      <span className="text-[#64748B] code-font">{opt.ext}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

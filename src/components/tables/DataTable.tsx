import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  emptyView?: React.ReactNode;
  mobileCardRender?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  pageSize = 10,
  emptyView,
  mobileCardRender,
}: DataTableProps<T>) {
  const { data: appData } = useAppStore();
  const compact = appData.settings.compactTables;

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    const getVal = col.sortValue;
    return [...data].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb), 'fr')
        : String(vb).localeCompare(String(va), 'fr');
    });
  }, [data, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageData = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    setPage(1);
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (data.length === 0 && emptyView) {
    return <>{emptyView}</>;
  }

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] rounded-md shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.2)] overflow-hidden">
      {/* Vue Tableau Desktop & Tablette */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#22252A]">
              {columns.map((col) => {
                const isSortable = Boolean(col.sortValue);
                const active = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    className={`px-4 py-2.5 text-[11.5px] font-semibold text-[#4B5563] dark:text-[#A5B4C5] whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={`inline-flex items-center gap-1 hover:text-[#181C22] dark:hover:text-[#F1F4F8] transition-colors ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.header}</span>
                        {active ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C]" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#426B78] dark:text-[#6F929C]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
            {pageData.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`${
                  onRowClick
                    ? 'cursor-pointer hover:bg-[#F0F1F3]/70 dark:hover:bg-[#17191D]/40'
                    : ''
                } transition-colors`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 ${compact ? 'py-2' : 'py-3'} text-sm text-[#181C22] dark:text-[#F1F4F8] ${
                      col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vue Mobile en liste structurée */}
      <div className="md:hidden divide-y divide-[#E2E5E9] dark:divide-[#363C44]">
        {pageData.map((row) => (
          <div
            key={keyExtractor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`p-4 space-y-2 ${
              onRowClick ? 'cursor-pointer active:bg-[#F0F1F3] dark:active:bg-[#17191D]' : ''
            }`}
          >
            {mobileCardRender ? (
              mobileCardRender(row)
            ) : (
              <div className="space-y-1.5">
                {columns
                  .filter((c) => !c.hideOnMobile)
                  .map((col) => (
                    <div key={col.key} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-xs text-[#4B5563] dark:text-[#A5B4C5] shrink-0">
                        {col.header}
                      </span>
                      <div className="text-right">{col.render(row)}</div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {sorted.length > pageSize && (
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-t border-[#E2E5E9] dark:border-[#363C44] bg-[#F0F1F3]/40 dark:bg-[#17191D]/30 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
          <span className="tabular-nums">
            Affichage {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, sorted.length)} sur {sorted.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] disabled:opacity-40 hover:bg-[#FFFFFF] dark:hover:bg-[#292D33] transition-colors"
              aria-label="Page précédente"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 tabular-nums font-medium text-[#181C22] dark:text-[#F1F4F8]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-[#E2E5E9] dark:border-[#363C44] disabled:opacity-40 hover:bg-[#FFFFFF] dark:hover:bg-[#292D33] transition-colors"
              aria-label="Page suivante"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

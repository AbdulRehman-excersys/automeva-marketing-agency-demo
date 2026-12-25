"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Select } from "@/components/ui/form";
import { useFlash } from "@/hooks/use-flash";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  caption: string;
  empty: ReactNode;
  initialSort?: { key: string; descending?: boolean };
  /** A string that changes when a record changes, plus whether it was only just created. */
  rowState?: (row: T) => { signature: string; fresh?: boolean };
}

function Row({
  signature,
  fresh,
  children,
}: {
  signature: string;
  fresh?: boolean;
  children: ReactNode;
}) {
  const flash = useFlash(signature, fresh);
  return (
    <tr
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-subtle/50 lg:table-row lg:p-0",
        flash && "animate-flash",
      )}
    >
      {children}
    </tr>
  );
}

/** Sortable table that collapses into labelled cards on small screens. The first column is the card title. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  empty,
  initialSort,
  rowState,
}: Props<T>) {
  const [sort, setSort] = useState({
    key: initialSort?.key ?? columns[0]!.key,
    descending: initialSort?.descending ?? false,
  });
  const sorted = useMemo(() => {
    const value = columns.find((column) => column.key === sort.key)?.sortValue;
    if (!value) return rows;
    return [...rows].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      const result =
        typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.descending ? -result : result;
    });
  }, [rows, columns, sort]);

  if (rows.length === 0) return <>{empty}</>;

  return (
    <>
      <div className="flex items-center gap-2 border-b px-4 py-2 lg:hidden">
        <label className="flex flex-1 items-center gap-2 text-xs text-faint">
          Sort by
          <Select
            className="flex-1"
            value={sort.key}
            onChange={(event) => setSort({ ...sort, key: event.target.value })}
          >
            {columns
              .filter((column) => column.sortValue)
              .map((column) => (
                <option key={column.key} value={column.key}>
                  {column.header}
                </option>
              ))}
          </Select>
        </label>
        <button
          type="button"
          className="rounded-lg border border-line-strong p-2"
          aria-label="Reverse sort order"
          onClick={() => setSort({ ...sort, descending: !sort.descending })}
        >
          {sort.descending ? <ArrowDown className="size-4" /> : <ArrowUp className="size-4" />}
        </button>
      </div>
      <div className="lg:overflow-x-auto">
        <table className="block w-full text-left text-[13px] lg:table">
          <caption className="sr-only">{caption}</caption>
          <thead className="hidden lg:table-header-group">
            <tr className="border-b bg-subtle/60">
              {columns.map((column) => {
                const active = sort.key === column.key;
                const Icon = !active ? ArrowUpDown : sort.descending ? ArrowDown : ArrowUp;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                    className={cn(
                      "px-3 py-2 text-xs font-medium whitespace-nowrap text-faint first:pl-4 last:pr-4",
                      column.className,
                    )}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        className={cn(
                          "inline-flex items-center gap-1 hover:text-ink",
                          active && "text-ink",
                        )}
                        onClick={() =>
                          setSort({
                            key: column.key,
                            descending: active ? !sort.descending : false,
                          })
                        }
                      >
                        {column.header}
                        <Icon aria-hidden className={cn("size-3", !active && "opacity-40")} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="block divide-y lg:table-row-group">
            {sorted.map((row) => (
              <Row key={rowKey(row)} {...(rowState?.(row) ?? { signature: "" })}>
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    className={cn(
                      "min-w-0 lg:table-cell lg:px-3 lg:py-3 lg:align-middle lg:first:pl-4 lg:last:pr-4",
                      index === 0 && "col-span-2",
                      column.className,
                    )}
                  >
                    {index > 0 && (
                      <span className="mb-0.5 block text-[11px] text-faint lg:hidden">
                        {column.header}
                      </span>
                    )}
                    {column.cell(row)}
                  </td>
                ))}
              </Row>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2 border-b p-3">{children}</div>;
}

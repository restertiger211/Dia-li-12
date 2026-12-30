import React from 'react';

export default function DataTable({ table }) {
  if (!table) return null;

  return (
    <div className="my-4 rounded-xl border border-sky-200/80 bg-white shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-sky-50 to-emerald-50/70 px-4 py-2.5 border-b border-sky-100">
        <p className="text-sm font-semibold text-sky-950">{table.title}</p>
        {table.unit && (
          <span className="text-xs font-medium text-sky-700 bg-white/90 px-2.5 py-0.5 rounded-full border border-sky-200/70">
            {table.unit}
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-700">
              {table.headers.map((header, idx) => (
                <th
                  key={idx}
                  className={`px-4 py-2.5 font-semibold whitespace-nowrap ${
                    idx === 0 ? 'text-left' : 'text-right'
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.rows.map((row, rIdx) => {
              const isTotal =
                typeof row[0] === 'string' &&
                (row[0].toLowerCase().startsWith('tổng') || row[0].toLowerCase().includes('cả nước'));
              return (
                <tr
                  key={rIdx}
                  className={`${
                    isTotal ? 'bg-sky-50/50 font-semibold text-slate-900' : 'hover:bg-slate-50/70 text-slate-700'
                  }`}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-2.5 ${
                        cIdx === 0 ? 'text-left' : 'text-right tabular-nums whitespace-nowrap'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.source && (
        <div className="px-4 py-1.5 bg-slate-50/60 border-t border-slate-100 text-right">
          <span className="text-[11px] italic text-slate-500">{table.source}</span>
        </div>
      )}
    </div>
  );
}

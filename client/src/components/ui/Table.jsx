import { Children, cloneElement, isValidElement } from 'react';

const ACTION_LABELS = new Set(['Actions', 'Action', 'Mark']);

/**
 * Responsive table. Desktop: a normal table. Phones (< 768px): every row becomes a card and each cell
 * is labelled with its column name — labels are added here automatically from `columns`, so pages
 * don't need any extra markup.
 */
export function Table({ columns, children, caption }) {
  const rows = Children.map(children, (row) => {
    if (!isValidElement(row)) return row;
    const cells = Children.toArray(row.props.children).filter(isValidElement);
    return cloneElement(
      row,
      undefined,
      cells.map((cell, i) => {
        const label = columns[i]?.label ?? '';
        return cloneElement(
          cell,
          { 'data-label': label, ...(ACTION_LABELS.has(label) && { 'data-actions': '' }) },
          <div className="rcell">{cell.props.children}</div>,
        );
      }),
    );
  });

  return (
    <div className="overflow-x-auto md:-mx-5 md:rounded-none">
      <table className="rtable min-w-full text-sm md:divide-y md:divide-slate-100">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-slate-50/80">
          <tr>
            {columns.map((c) => (
              <th
                key={c.key ?? c.label}
                scope="col"
                className={`whitespace-nowrap px-4 py-3 text-left first:pl-5 last:pr-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${c.className ?? ''}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="md:divide-y md:divide-slate-100 md:bg-white">{rows}</tbody>
      </table>
    </div>
  );
}

export function Td({ className = '', children, ...props }) {
  return (
    <td className={`whitespace-nowrap px-4 py-3.5 text-slate-700 first:pl-5 last:pr-5 ${className}`} {...props}>
      {children}
    </td>
  );
}

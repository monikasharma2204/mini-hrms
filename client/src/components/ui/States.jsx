import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import Button from './Button';

export function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-10 text-sm text-slate-500 ${className}`} role="status">
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden />
      {label}
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Spinner label="Loading Mini HRMS…" />
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      <Inbox className="h-10 w-10 text-slate-300" aria-hidden />
      <p className="font-medium text-slate-700">{title}</p>
      {message && <p className="max-w-sm text-sm text-slate-500">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Could not load data.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center" role="alert">
      <AlertTriangle className="h-10 w-10 text-red-400" aria-hidden />
      <p className="text-sm text-slate-600">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Renders loading / error / empty states for an RTK Query result, otherwise the children. */
export function QueryState({ query, isEmpty, emptyTitle, emptyMessage, children }) {
  if (query.isLoading) return <Spinner />;
  if (query.isError) {
    const msg = query.error?.data?.message || (query.error?.status === 'FETCH_ERROR' ? 'Cannot reach the server.' : 'Could not load data.');
    return <ErrorState message={msg} onRetry={query.refetch} />;
  }
  if (isEmpty) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return children;
}

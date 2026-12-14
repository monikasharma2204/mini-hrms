import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-center">
      <p className="text-5xl font-bold text-navy-900">404</p>
      <p className="text-slate-600">The page you are looking for does not exist.</p>
      <Link to="/" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
        Go to dashboard
      </Link>
    </div>
  );
}

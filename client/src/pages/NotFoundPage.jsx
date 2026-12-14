import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-glow">
        <Compass className="h-8 w-8" aria-hidden />
      </div>
      <p className="bg-gradient-to-r from-navy-900 to-indigo-600 bg-clip-text text-6xl font-extrabold text-transparent">404</p>
      <p className="text-slate-600">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700"
      >
        Go to dashboard
      </Link>
    </div>
  );
}

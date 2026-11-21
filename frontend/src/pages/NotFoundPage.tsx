import { Link } from 'react-router-dom';
import { BookOpen, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <BookOpen className="w-16 h-16 text-slate-200 mb-6" />
      <h1 className="text-5xl font-bold text-slate-900 mb-3">404</h1>
      <p className="text-lg text-slate-600 mb-2">Page Not Found</p>
      <p className="text-slate-400 mb-8 max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 bg-brand-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-brand-700 transition-colors"
      >
        <Home className="w-4 h-4" />
        Go Home
      </Link>
    </div>
  );
}

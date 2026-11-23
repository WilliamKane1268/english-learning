import { Link } from 'react-router-dom';
import { BookOpen, TestTube2, BookMarked, Zap, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { account } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Master English with{' '}
              <span className="text-amber-300">Confidence</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-8 leading-relaxed">
              Practice with real IELTS-style tests, track your progress, and build your vocabulary
              with smart flashcards powered by spaced repetition.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/tests"
                className="inline-flex items-center justify-center gap-2 bg-brand-500 text-white font-semibold px-8 py-3 rounded-xl hover:bg-brand-400 border border-brand-400 transition-colors"
              >
                <TestTube2 className="w-5 h-5" />
                Browse Tests
              </Link>
              <Link
                to="/vocabulary"
                className="inline-flex items-center justify-center gap-2 bg-brand-500 text-white font-semibold px-8 py-3 rounded-xl hover:bg-brand-400 border border-brand-400 transition-colors"
              >
                <BookMarked className="w-5 h-5" />
                Start Vocabulary
              </Link>
            </div>
            {account && (
              <p className="mt-6 text-blue-200 text-sm">
                Welcome back, <strong className="text-white">{account.name}</strong>! Ready to continue learning?
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900">Everything you need to succeed</h2>
            <p className="mt-3 text-slate-500 text-lg">A complete English learning platform built for serious learners.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: TestTube2,
                color: 'bg-blue-50 text-blue-600',
                title: 'Real Practice Tests',
                description: 'Take IELTS-style tests for Listening, Reading, Speaking, and Writing with instant grading and detailed feedback.',
              },
              {
                icon: BookMarked,
                color: 'bg-emerald-50 text-emerald-600',
                title: 'Smart Flashcards',
                description: 'Build vocabulary with spaced repetition. The system schedules reviews at the perfect time — just before you forget.',
              },
              {
                icon: TrendingUp,
                color: 'bg-purple-50 text-purple-600',
                title: 'Track Your Progress',
                description: 'Review all your test attempts, scores, and correct/incorrect answers to identify areas for improvement.',
              },
            ].map(({ icon: Icon, color, title, description }) => (
              <div key={title} className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} mb-5`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-brand-600 to-indigo-600 rounded-3xl p-12 text-white">
            <Zap className="w-10 h-10 mx-auto mb-4 text-amber-300" />
            <h2 className="text-3xl font-bold mb-3">Ready to level up your English?</h2>
            <p className="text-blue-100 mb-7 text-lg">Start with a free test today. No registration required.</p>
            <Link
              to="/tests"
              className="inline-flex items-center gap-2 bg-brand-500 text-white font-semibold px-8 py-3 rounded-xl hover:bg-brand-400 border border-brand-400 transition-colors"
            >
              Start Learning Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

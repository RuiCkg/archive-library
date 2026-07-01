import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const archiveCards = [
  {
    title: 'Movie Nights',
    href: '/movies',
    description: 'A tiny theater for the films that became part of your shared language.',
    className: 'from-pink-100 via-rose-50 to-orange-50 border-pink-200',
  },
  {
    title: 'Cozy Shows',
    href: '/tv',
    description: 'Warm room energy for comfort rewatches, long arcs, and sofa seasons.',
    className: 'from-amber-100 via-pink-50 to-violet-100 border-amber-200',
  },
  {
    title: 'Little Library',
    href: '/books',
    description: 'A quiet shelf for finished pages, sweet notes, and borrowed thoughts.',
    className: 'from-emerald-100 via-teal-50 to-pink-50 border-emerald-200',
  },
];

export function LandingPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl flex-col justify-center px-6 py-12">
      <div className="max-w-3xl">
        <p className="mb-4 text-sm uppercase tracking-[0.28em] text-archive-rose">
          A private little archive
        </p>
        <h1 className="font-display text-5xl leading-tight text-archive-cocoa md:text-7xl">
          Keep the stories you two lived with.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-archive-cocoa/70">
          Save movies, shows, and books with ratings, notes, dates, and the small feelings
          that make them yours.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/register"
            className="rounded-full bg-archive-rose px-5 py-3 text-sm font-medium text-white shadow-sm shadow-pink-200 transition hover:bg-pink-600"
          >
            Start the archive
          </Link>
          <Link
            to="/login"
            className="rounded-full border border-pink-200 bg-white/70 px-5 py-3 text-sm font-medium text-archive-cocoa transition hover:bg-pink-50"
          >
            Login
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {archiveCards.map((card, index) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.45 }}
          >
            <Link
              to={card.href}
              className={`group block min-h-72 rounded-lg border bg-gradient-to-br p-6 shadow-lg shadow-pink-100/80 transition duration-300 hover:-translate-y-1 hover:shadow-pink-200/80 ${card.className}`}
            >
              <div className="flex h-full flex-col justify-between">
                <span className="text-sm uppercase tracking-[0.22em] text-archive-cocoa/45">
                  Archive
                </span>
                <div>
                  <h2 className="font-display text-4xl text-archive-cocoa">{card.title}</h2>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-archive-cocoa/70">
                    {card.description}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

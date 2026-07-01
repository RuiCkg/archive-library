import { motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../features/auth/AuthContext';

type AuthPageProps = {
  mode: 'login' | 'register';
};

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isInitializing, login, register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectPath = (location.state as LocationState | null)?.from?.pathname ?? '/dashboard';

  if (!isInitializing && isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isRegister) {
        await register({ name, email, password });
      } else {
        await login({ email, password });
      }

      navigate(redirectPath, { replace: true });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Authentication failed. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-10 px-6 py-12 lg:grid-cols-[1fr_440px]">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-archive-rose">
          {isRegister ? 'Create your archive' : 'Welcome back'}
        </p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-archive-cocoa md:text-7xl">
          {isRegister ? 'Start collecting what mattered.' : 'Return to your shelves.'}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-archive-cocoa/70">
          Your archive is private by default, built for ratings, memories, and the quiet
          satisfaction of seeing your media life take shape.
        </p>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        onSubmit={handleSubmit}
        className="rounded-lg border border-pink-200 bg-white/80 p-6 shadow-xl shadow-pink-100/70 backdrop-blur"
      >
        <div className="mb-6">
          <h2 className="font-display text-3xl text-archive-cocoa">
            {isRegister ? 'Register' : 'Login'}
          </h2>
          <p className="mt-2 text-sm text-archive-cocoa/60">
            {isRegister
              ? 'Use a strong password with uppercase, lowercase, and a number.'
              : 'Use the account you created for this archive.'}
          </p>
        </div>

        <div className="space-y-4">
          {isRegister ? (
            <label className="block">
              <span className="text-sm text-archive-cocoa/75">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                autoComplete="name"
                required
              />
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm text-archive-cocoa/75">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
              autoComplete="email"
              required
              type="email"
            />
          </label>

          <label className="block">
            <span className="text-sm text-archive-cocoa/75">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              type="password"
            />
          </label>
        </div>

        {error ? (
          <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full rounded-md bg-archive-rose px-4 py-3 font-medium text-white transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Please wait...' : isRegister ? 'Create account' : 'Login'}
        </button>

        <p className="mt-5 text-center text-sm text-archive-cocoa/60">
          {isRegister ? 'Already have an account?' : 'New to Personal Archive?'}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-medium text-archive-rose hover:text-pink-600"
          >
            {isRegister ? 'Login' : 'Register'}
          </Link>
        </p>
      </motion.form>
    </section>
  );
}

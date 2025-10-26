'use client';

    import { useState } from 'react';
    import { useAuth } from '@/context/AuthContext';
    import Link from 'next/link';

    export default function LoginForm() {
      const [identifier, setIdentifier] = useState(''); // Can be email or username
      const [password, setPassword] = useState('');
      const [error, setError] = useState('');
      const [loading, setLoading] = useState(false);

      const { login } = useAuth(); // Get the login function from our context

      const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!identifier || !password) {
          setError('Please enter both email/username and password.');
          setLoading(false);
          return;
        }

        const result = await login(identifier, password);

        if (!result.success) {
          setError(result.message || 'Failed to login. Please check your credentials.');
        }
        // On success, the AuthContext's login function will handle redirection.
        
        setLoading(false);
      };

      return (
        <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-md">
          <h1 className="text-2xl font-bold text-center text-white">Login to GigFlow</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="identifier"
                className="block text-sm font-medium text-gray-300"
              >
                Email or Username
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="you@example.com or your_username"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-300"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2 font-semibold text-white bg-teal-500 rounded-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          </form>
          <p className="text-sm text-center text-gray-400">
            Don't have an account?{' '}
            <Link href="/register" className="font-medium text-teal-400 hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      );
    }
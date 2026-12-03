'use client';

import { getUsers, type UserRow } from '@/lib/utils';
import React, { useCallback, useState, useEffect } from 'react';

const CONFIG_ERROR_MESSAGE =
  'Server configuration is missing: SUPABASE_URL and/or SUPABASE_KEY are not set for this project. Add them in your EdgeOne Pages project environment variables and redeploy.';

const FALLBACK_ERROR_MESSAGE = 'Could not load users. Please try again.';

const MAX_ERROR_LENGTH = 300;

/**
 * Normalizes a backend/config error into a short, client-safe message and
 * reports whether it is a "missing environment variables" configuration error.
 */
function resolveErrorInfo(err: unknown): { message: string; isConfig: boolean } {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const trimmed = raw.trim();

  const code =
    err && typeof err === 'object' && 'code' in err
      ? (err as { code?: unknown }).code
      : undefined;

  const isConfig =
    code === 'MISSING_ENV' ||
    /SUPABASE_URL|SUPABASE_KEY/i.test(trimmed) ||
    /missing\s+environment|environment\s+configuration/i.test(trimmed);

  if (isConfig) {
    return { message: CONFIG_ERROR_MESSAGE, isConfig: true };
  }

  if (!trimmed) {
    return { message: FALLBACK_ERROR_MESSAGE, isConfig: false };
  }

  return {
    message:
      trimmed.length > MAX_ERROR_LENGTH
        ? `${trimmed.slice(0, MAX_ERROR_LENGTH)}…`
        : trimmed,
    isConfig: false,
  };
}

export default function Users() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState('');
  const [isConfigError, setIsConfigError] = useState(false);

  const fetchUsers = useCallback(async ({ silent = false }: { silent?: boolean } = {}) => {
    if (silent) {
      setRetrying(true);
    } else {
      setLoading(true);
    }
    setError('');
    setIsConfigError(false);

    try {
      const payload = await getUsers();

      if (payload && Array.isArray(payload.users)) {
        setUsers(payload.users);
      } else {
        setUsers([]);
        setError(FALLBACK_ERROR_MESSAGE);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      const info = resolveErrorInfo(err);
      setUsers([]);
      setError(info.message);
      setIsConfigError(info.isConfig);
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-300 bg-black">
        <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
      </div>
    );
  }

  const showEmptyState = !error && users.length === 0;

  return (
    <div className="flex items-center justify-center min-h-screen text-gray-300 bg-black">
      <div className="w-full max-w-4xl p-8 bg-gray-900 rounded-lg shadow-xl">
        <h1 className="mb-6 text-3xl font-bold text-gray-100">
          <a
            href="https://edgeone.ai/products/pages"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            EdgeOne Pages: Supabase Database
          </a>
        </h1>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Location</th>
                <th className="p-3 text-left">Occupation</th>
              </tr>
            </thead>
            {error ? (
              <tbody>
                <tr>
                  <td
                    colSpan={4}
                    className={`p-3 text-center ${isConfigError ? 'text-amber-400' : 'text-red-500'}`}
                  >
                    {error}
                  </td>
                </tr>
              </tbody>
            ) : showEmptyState ? (
              <tbody>
                <tr>
                  <td colSpan={4} className="p-3 text-center text-gray-400">
                    No users found.
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {users.map((user, index) => (
                  <tr key={user.id ?? index} className="border-b border-gray-700">
                    <td className="p-3">{`${user['First Name'] ?? ''} ${user['Last Name'] ?? ''}`}</td>
                    <td className="p-3">{user.Email ?? ''}</td>
                    <td className="p-3">{`${user.City ?? ''}, ${user.Country ?? ''}`}</td>
                    <td className="p-3">{user.Occupation ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {(error || showEmptyState) && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => fetchUsers({ silent: true })}
              disabled={retrying}
              className="px-4 py-2 text-sm font-medium text-gray-100 transition-colors bg-blue-600 rounded-md hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {retrying ? 'Retrying…' : 'Retry'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

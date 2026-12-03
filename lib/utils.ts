import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function getUsers(): Promise<{ users?: unknown }> {
  const host =
    process.env.NODE_ENV === 'development' ? 'http://localhost:8088' : '';

  const res = await fetch(`${host}/users`);

  if (!res.ok) {
    throw new Error(`Failed to fetch users: HTTP ${res.status}`);
  }

  return res.json();
}

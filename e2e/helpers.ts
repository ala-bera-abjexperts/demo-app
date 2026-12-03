import path from 'path';
import { expect, request, test, type APIRequestContext, type Page } from '@playwright/test';

// Seeded users from supabase/seed.sql; all share the same local password.
export const PASSWORD = 'password123';

const authFile = (role: string) => path.join(__dirname, '.auth', `${role}.json`);

export const USERS = {
  admin: { email: 'admin@company.com', authFile: authFile('admin') },
  hr: { email: 'hr.manager@company.com', authFile: authFile('hr') },
  employee: {
    email: 'john.doe@company.com',
    id: '00000000-0000-0000-0000-000000000004',
    authFile: authFile('employee'),
  },
  // Check-in works once per day, so attendance tests use their own user.
  attendance: { email: 'jane.smith@company.com', authFile: authFile('attendance') },
} as const;

export type Role = keyof typeof USERS;

export interface ApiBody<T = unknown> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
}

export async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login');
  await page.getByPlaceholder('john.doe@company.com').fill(email);
  await page.getByPlaceholder('Enter your password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
}

export async function loginAndWait(page: Page, email: string) {
  await login(page, email);
  await expect(page).toHaveURL(/\/employee$/);
}

/** API client carrying the saved session of one role. */
export async function apiAs(role: Role): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: test.info().project.use.baseURL,
    storageState: USERS[role].authFile,
  });
}

/** API client with no session. */
export async function anonymousApi(): Promise<APIRequestContext> {
  return request.newContext({ baseURL: test.info().project.use.baseURL });
}

/** ISO datetime of a weekday `daysAhead` days from today, at midnight UTC. */
export function futureWeekday(daysAhead: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysAhead);

  // Move Saturday/Sunday to Monday so weekend rules do not change the day count.
  const day = date.getUTCDay();
  if (day === 6) date.setUTCDate(date.getUTCDate() + 2);
  if (day === 0) date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString();
}

/** Random offset so repeated runs do not request overlapping leave days. */
export function randomDaysAhead(min = 60, max = 300): number {
  return min + Math.floor(Math.random() * (max - min));
}

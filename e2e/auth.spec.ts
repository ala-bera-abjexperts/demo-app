import { expect, test } from '@playwright/test';
import { USERS, login, loginAndWait } from './helpers';

const loggedOut = { cookies: [], origins: [] };

test.describe('Login page', () => {
  test.use({ storageState: loggedOut });

  test('shows the login form', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByText('Welcome to HRMS')).toBeVisible();
    await expect(page.getByPlaceholder('john.doe@company.com')).toBeVisible();
    await expect(page.getByPlaceholder('Enter your password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeEnabled();
  });

  test('empty submit shows field errors', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('wrong password is refused', async ({ page }) => {
    await login(page, USERS.employee.email, 'wrong-password');

    await expect(page.getByText('Login Failed')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('unknown email is refused', async ({ page }) => {
    await login(page, 'nobody@company.com');

    await expect(page.getByText('Login Failed')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  for (const role of ['admin', 'hr', 'employee'] as const) {
    test(`${role} can log in`, async ({ page }) => {
      await loginAndWait(page, USERS[role].email);

      await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    });
  }

  test('protected page sends a logged-out user to login', async ({ page }) => {
    await page.goto('/employee');

    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Home page sends each role to its dashboard', () => {
  const homes = [
    { role: 'admin', url: /\/admin$/, heading: 'Admin Dashboard' },
    { role: 'hr', url: /\/hr$/, heading: 'HR Dashboard' },
    { role: 'employee', url: /\/employee$/, heading: 'Dashboard' },
  ] as const;

  for (const home of homes) {
    test.describe(home.role, () => {
      test.use({ storageState: USERS[home.role].authFile });

      test(`opens ${home.heading}`, async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL(home.url);
        await expect(page.getByRole('heading', { level: 1, name: home.heading })).toBeVisible();
      });
    });
  }
});

test.describe('Employee access', () => {
  test.use({ storageState: USERS.employee.authFile });

  for (const path of ['/hr', '/hr/employees', '/admin', '/admin/settings']) {
    test(`is sent away from ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL(/\/employee$/);
    });
  }

  test('sees only employee links', async ({ page }) => {
    await page.goto('/employee');
    const nav = page.locator('aside nav');

    for (const name of ['Dashboard', 'My Attendance', 'My Leaves', 'Holidays']) {
      await expect(nav.getByRole('link', { name })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Employees' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Settings' })).toHaveCount(0);
    await expect(page.getByText('Employee Portal')).toBeVisible();
  });

  test('header shows the full name', async ({ page }) => {
    await page.goto('/employee');

    await expect(page.getByRole('heading', { name: /John!/ })).toBeVisible();
    await expect(page.locator('header').getByText('John Doe')).toBeVisible();
  });

  test('sign out ends the session', async ({ page }) => {
    await page.goto('/employee');
    await page.locator('header').getByRole('button', { name: USERS.employee.email }).click();
    await page.getByRole('button', { name: 'Sign Out' }).click();

    await expect(page).toHaveURL(/\/login/);
    await page.goto('/employee');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('HR access', () => {
  test.use({ storageState: USERS.hr.authFile });

  test('is sent away from admin pages', async ({ page }) => {
    await page.goto('/admin');

    await expect(page).toHaveURL(/\/employee$/);
  });

  test('sees HR links', async ({ page }) => {
    await page.goto('/hr');
    const nav = page.locator('aside nav');

    for (const name of ['Dashboard', 'Employees', 'Leave Requests', 'Holidays']) {
      await expect(nav.getByRole('link', { name })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Settings' })).toHaveCount(0);
    await expect(page.getByText('HR Portal')).toBeVisible();
  });
});

test.describe('Admin access', () => {
  test.use({ storageState: USERS.admin.authFile });

  test('can open HR pages', async ({ page }) => {
    await page.goto('/hr');

    await expect(page).toHaveURL(/\/hr$/);
    await expect(page.getByRole('heading', { level: 1, name: 'HR Dashboard' })).toBeVisible();
  });

  test('sees admin links', async ({ page }) => {
    await page.goto('/admin');
    const nav = page.locator('aside nav');

    for (const name of ['Dashboard', 'Employees', 'Leave Requests', 'Holidays', 'Settings']) {
      await expect(nav.getByRole('link', { name })).toBeVisible();
    }
    await expect(page.getByText('Admin Portal')).toBeVisible();
  });
});

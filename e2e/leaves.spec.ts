import { expect, test, type APIRequestContext } from '@playwright/test';
import { USERS, apiAs, futureWeekday, randomDaysAhead, type ApiBody } from './helpers';

interface LeaveRequest {
  id: string;
  user_id: string;
  status: string;
}

async function requestLeave(api: APIRequestContext, date: string, reason = 'Family function at home') {
  return api.post('/api/leaves/request', {
    data: { leaveType: 'CASUAL_LEAVE', startDate: date, endDate: date, reason },
  });
}

/** Creates a one-day pending leave for john.doe and returns its id. */
async function createPendingLeave(daysAhead: number): Promise<string> {
  const api = await apiAs('employee');
  const res = await requestLeave(api, futureWeekday(daysAhead));
  const body = (await res.json()) as ApiBody<LeaveRequest>;

  expect(res.status(), JSON.stringify(body)).toBe(201);
  expect(body.data?.status).toBe('PENDING');
  await api.dispose();

  return body.data!.id;
}

test.describe('Leave pages', () => {
  test.describe('employee', () => {
    test.use({ storageState: USERS.employee.authFile });

    test('My Leaves shows balances and requests', async ({ page }) => {
      await page.goto('/employee/leaves');

      await expect(page.getByRole('heading', { level: 1, name: 'My Leaves' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Apply for Leave' })).toBeVisible();
      for (const column of ['Type', 'Start Date', 'End Date', 'Days', 'Reason', 'Status']) {
        await expect(page.getByRole('columnheader', { name: column, exact: true })).toBeVisible();
      }
    });

    test('cannot open the HR leave page', async ({ page }) => {
      await page.goto('/hr/leaves');

      await expect(page).toHaveURL(/\/employee$/);
    });
  });

  test.describe('HR', () => {
    test.use({ storageState: USERS.hr.authFile });

    test('Leave Management offers Approve and Reject on pending rows only', async ({ page }) => {
      await page.goto('/hr/leaves');

      await expect(page.getByRole('heading', { level: 1, name: 'Leave Management' })).toBeVisible();
      await expect(page.getByText('Pending Requests')).toBeVisible();

      const rows = page.locator('tbody tr');
      const pendingRows = rows.filter({ hasText: 'PENDING' });
      const otherRows = rows.filter({ hasNotText: 'PENDING' });

      for (const row of await pendingRows.all()) {
        await expect(row.getByRole('button', { name: 'Approve' })).toBeVisible();
        await expect(row.getByRole('button', { name: 'Reject' })).toBeVisible();
      }
      for (const row of await otherRows.all()) {
        await expect(row.getByRole('button', { name: 'Approve' })).toHaveCount(0);
      }
    });
  });

  test.describe('admin', () => {
    test.use({ storageState: USERS.admin.authFile });

    test('admin leave page opens the HR leave page', async ({ page }) => {
      await page.goto('/admin/leaves');

      await expect(page).toHaveURL(/\/hr\/leaves$/);
    });
  });
});

test.describe('Leave request API', () => {
  test('a past date is refused', async () => {
    const api = await apiAs('employee');
    const res = await requestLeave(api, futureWeekday(-10));
    const body = (await res.json()) as ApiBody;

    expect(res.status()).toBe(400);
    expect(body.error?.code).toBe('PAST_DATE');
    await api.dispose();
  });

  test('a start date after the end date is refused', async () => {
    const api = await apiAs('employee');
    const res = await api.post('/api/leaves/request', {
      data: {
        leaveType: 'CASUAL_LEAVE',
        startDate: futureWeekday(40),
        endDate: futureWeekday(30),
        reason: 'Family function at home',
      },
    });
    const body = (await res.json()) as ApiBody;

    expect(res.status()).toBe(400);
    expect(body.error?.code).toBe('INVALID_DATES');
    await api.dispose();
  });

  test('a reason shorter than 10 characters is refused', async () => {
    const api = await apiAs('employee');
    const res = await requestLeave(api, futureWeekday(randomDaysAhead()), 'Short');
    const body = (await res.json()) as ApiBody;

    expect(res.status()).toBe(400);
    expect(body.error?.code).toBe('VALIDATION_ERROR');
    await api.dispose();
  });

  test('an unknown leave type is refused', async () => {
    const api = await apiAs('employee');
    const date = futureWeekday(randomDaysAhead());
    const res = await api.post('/api/leaves/request', {
      data: { leaveType: 'HOLIDAY', startDate: date, endDate: date, reason: 'Family function at home' },
    });

    expect(res.status()).toBe(400);
    await api.dispose();
  });

  test('employee requests leave and HR approves it once', async () => {
    const leaveId = await createPendingLeave(randomDaysAhead());

    await test.step('the employee cannot approve', async () => {
      const api = await apiAs('employee');
      const res = await api.put(`/api/leaves/${leaveId}/approve`, { data: {} });

      expect(res.status()).toBe(403);
      await api.dispose();
    });

    await test.step('HR approves', async () => {
      const api = await apiAs('hr');
      const res = await api.put(`/api/leaves/${leaveId}/approve`, { data: {} });

      expect(res.status(), await res.text()).toBe(200);
      await api.dispose();
    });

    await test.step('a second approval is refused', async () => {
      const api = await apiAs('hr');
      const res = await api.put(`/api/leaves/${leaveId}/approve`, { data: {} });
      const body = (await res.json()) as ApiBody;

      expect(res.status()).toBe(400);
      expect(body.error?.code).toBe('ALREADY_PROCESSED');
      await api.dispose();
    });
  });

  test('HR rejects a leave with a reason', async () => {
    const leaveId = await createPendingLeave(randomDaysAhead(310, 360));
    const api = await apiAs('hr');

    await test.step('a short rejection reason is refused', async () => {
      const res = await api.put(`/api/leaves/${leaveId}/reject`, { data: { reason: 'No' } });

      expect(res.status()).toBe(400);
    });

    await test.step('a proper rejection is accepted', async () => {
      const res = await api.put(`/api/leaves/${leaveId}/reject`, {
        data: { reason: 'Team is short-staffed that week' },
      });

      expect(res.status(), await res.text()).toBe(200);
    });
    await api.dispose();
  });

  test('an employee only sees their own leave requests', async () => {
    const api = await apiAs('employee');
    const res = await api.get('/api/leaves/requests');
    const body = (await res.json()) as ApiBody<{ requests: LeaveRequest[] }>;

    expect(res.status(), JSON.stringify(body)).toBe(200);
    for (const request of body.data?.requests ?? []) {
      expect(request.user_id).toBe(USERS.employee.id);
    }
    await api.dispose();
  });

  test('an employee reads their leave balance', async () => {
    const api = await apiAs('employee');
    const res = await api.get('/api/leaves/balance');
    const body = (await res.json()) as ApiBody<{ casualLeaves: { allocated: number; available: number } }>;

    expect(res.status(), JSON.stringify(body)).toBe(200);
    expect(body.data?.casualLeaves.allocated).toBeGreaterThan(0);
    await api.dispose();
  });
});

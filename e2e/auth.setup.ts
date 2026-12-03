import { test as setup } from '@playwright/test';
import { USERS, loginAndWait, type Role } from './helpers';

// Log in once per role and save the session for the other tests.
for (const role of Object.keys(USERS) as Role[]) {
  setup(`log in as ${role}`, async ({ page }) => {
    await loginAndWait(page, USERS[role].email);
    await page.context().storageState({ path: USERS[role].authFile });
  });
}

import { expect, test } from "@playwright/test";
import { USERS, anonymousApi, apiAs, type ApiBody } from "./helpers";

test.describe("Check in and check out", () => {
  // The second test relies on the check-in made by the first.
  test.describe.configure({ mode: "serial" });
  test.use({ storageState: USERS.attendance.authFile });

  test("employee checks in and out from the dashboard", async ({ page }) => {
    await page.goto("/employee");
    await expect(page.getByText("Ready to start your day?")).toBeVisible();

    const [checkIn] = await Promise.all([
      page.waitForResponse((res) =>
        res.url().endsWith("/api/attendance/check-in"),
      ),
      page.getByRole("button", { name: "Check In" }).click(),
    ]);
    const checkInBody = (await checkIn.json()) as ApiBody;

    test.skip(
      checkInBody.error?.code === "ALREADY_CHECKED_IN",
      "jane.smith already checked in today; this flow can run once per day",
    );
    expect(checkIn.status(), JSON.stringify(checkInBody)).toBe(201);
    await expect(page.getByText("Checked in successfully!")).toBeVisible();
    await expect(page.getByText("Work Hours Today")).toBeVisible();

    const [checkOut] = await Promise.all([
      page.waitForResponse((res) =>
        res.url().endsWith("/api/attendance/check-out"),
      ),
      page.getByRole("button", { name: "Check Out" }).click(),
    ]);

    expect(checkOut.status(), await checkOut.text()).toBe(200);
    await expect(page.getByText(/Checked out successfully!/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Check In" })).toBeVisible();
  });

  test("a second check-in on the same day is refused", async () => {
    const api = await apiAs("attendance");
    const res = await api.post("/api/attendance/check-in", { data: {} });
    const body = (await res.json()) as ApiBody;

    expect(res.status(), JSON.stringify(body)).toBe(400);
    expect(body.error?.code).toBe("ALREADY_CHECKED_IN");
    await api.dispose();
  });
});

test.describe("Attendance API access", () => {
  test("check-in without a session is refused", async () => {
    const api = await anonymousApi();
    const res = await api.post("/api/attendance/check-in", {
      data: {},
      maxRedirects: 0,
    });

    // The middleware may answer with a redirect to /login before the route's own 401.
    expect([401, 302, 303, 307, 308]).toContain(res.status());
    if (res.status() !== 401)
      expect(res.headers()["location"]).toContain("/login");
    await api.dispose();
  });

  test("an employee cannot read the company attendance status", async () => {
    const api = await apiAs("employee");
    const res = await api.get("/api/attendance/status");

    expect(res.status()).toBe(403);
    await api.dispose();
  });

  test("HR reads the company attendance status", async () => {
    const api = await apiAs("hr");
    const res = await api.get("/api/attendance/status");
    const body = (await res.json()) as ApiBody<{
      total: number;
      present: number;
      absent: number;
    }>;

    expect(res.status(), JSON.stringify(body)).toBe(200);
    expect(body.data?.total).toBeGreaterThan(0);
    expect(typeof body.data?.present).toBe("number");
    expect(typeof body.data?.absent).toBe("number");
    await api.dispose();
  });
});

test.describe("My Attendance page", () => {
  test.use({ storageState: USERS.employee.authFile });

  test("shows the summary and history table", async ({ page }) => {
    await page.goto("/employee/attendance");

    await expect(
      page.getByRole("heading", { level: 1, name: "My Attendance" }),
    ).toBeVisible();
    for (const label of [
      "Total Days",
      "Present",
      "Absent",
      "Late",
      "Avg Hours",
    ]) {
      await expect(
        page.getByText(label, { exact: true }).first(),
      ).toBeVisible();
    }
    for (const column of ["Date", "Check In", "Check Out", "Hours", "Status"]) {
      await expect(
        page.getByRole("columnheader", { name: column, exact: true }),
      ).toBeVisible();
    }
  });

  test("is reachable from the sidebar", async ({ page }) => {
    await page.goto("/employee");
    await page
      .locator("aside nav")
      .getByRole("link", { name: "My Attendance" })
      .click();

    await expect(page).toHaveURL(/\/employee\/attendance$/);
  });
});

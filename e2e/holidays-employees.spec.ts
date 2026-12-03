import { expect, test } from "@playwright/test";
import {
  USERS,
  apiAs,
  futureWeekday,
  randomDaysAhead,
  type ApiBody,
} from "./helpers";

test.describe("Holiday pages", () => {
  test.describe("employee", () => {
    test.use({ storageState: USERS.employee.authFile });

    test("Company Holidays shows the calendar", async ({ page }) => {
      await page.goto("/employee/holidays");

      await expect(
        page.getByRole("heading", { level: 1, name: "Company Holidays" }),
      ).toBeVisible();
      await expect(page.getByText("Total Holidays")).toBeVisible();
      await expect(page.getByText("Holiday Calendar 2025")).toBeVisible();
    });

    test("cannot open holiday management", async ({ page }) => {
      await page.goto("/hr/holidays");

      await expect(page).toHaveURL(/\/employee$/);
    });
  });

  test.describe("HR", () => {
    test.use({ storageState: USERS.hr.authFile });

    test("Holiday Management lists holidays with actions", async ({ page }) => {
      await page.goto("/hr/holidays");

      await expect(
        page.getByRole("heading", { level: 1, name: "Holiday Management" }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Add Holiday" }),
      ).toBeVisible();
      for (const column of ["Holiday Name", "Date", "Type", "Actions"]) {
        await expect(
          page.getByRole("columnheader", { name: column, exact: true }),
        ).toBeVisible();
      }

      const firstRow = page.locator("tbody tr").first();
      await expect(
        firstRow.getByRole("button", { name: "Edit" }),
      ).toBeVisible();
      await expect(
        firstRow.getByRole("button", { name: "Delete" }),
      ).toBeVisible();
    });
  });

  test.describe("admin", () => {
    test.use({ storageState: USERS.admin.authFile });

    test("admin holiday page opens holiday management", async ({ page }) => {
      await page.goto("/admin/holidays");

      await expect(page).toHaveURL(/\/hr\/holidays$/);
    });
  });
});

test.describe("Holiday API", () => {
  test("anyone logged in can list holidays", async () => {
    const api = await apiAs("employee");
    const res = await api.get("/api/holidays");
    const body = (await res.json()) as ApiBody<{ holidays: unknown[] }>;

    expect(res.status(), JSON.stringify(body)).toBe(200);
    expect(Array.isArray(body.data?.holidays)).toBe(true);
    await api.dispose();
  });

  test("an employee cannot create a holiday", async () => {
    const api = await apiAs("employee");
    const res = await api.post("/api/holidays", {
      data: {
        name: "Employee Holiday",
        date: futureWeekday(randomDaysAhead()),
      },
    });

    expect(res.status()).toBe(403);
    await api.dispose();
  });

  test("a holiday name shorter than 3 characters is refused", async () => {
    const api = await apiAs("hr");
    const res = await api.post("/api/holidays", {
      data: { name: "Ab", date: futureWeekday(randomDaysAhead()) },
    });
    const body = (await res.json()) as ApiBody;

    expect(res.status()).toBe(400);
    expect(body.error?.code).toBe("VALIDATION_ERROR");
    await api.dispose();
  });

  test("HR creates a holiday and only admin can delete it", async () => {
    const hr = await apiAs("hr");
    const admin = await apiAs("admin");
    let holidayId = "";

    await test.step("HR creates the holiday", async () => {
      const res = await hr.post("/api/holidays", {
        data: {
          name: `E2E Holiday ${Date.now()}`,
          date: futureWeekday(randomDaysAhead()),
          isOptional: false,
        },
      });
      const body = (await res.json()) as ApiBody<{ id: string }>;

      expect(res.status(), JSON.stringify(body)).toBe(201);
      holidayId = body.data!.id;
    });

    await test.step("HR cannot delete it", async () => {
      const res = await hr.delete(`/api/holidays/${holidayId}`);

      expect(res.status()).toBe(403);
    });

    await test.step("admin deletes it", async () => {
      const res = await admin.delete(`/api/holidays/${holidayId}`);

      expect(res.status(), await res.text()).toBe(200);
    });

    await hr.dispose();
    await admin.dispose();
  });
});

test.describe("Employee pages", () => {
  test.describe("employee", () => {
    test.use({ storageState: USERS.employee.authFile });

    test("cannot open employee management", async ({ page }) => {
      await page.goto("/hr/employees");

      await expect(page).toHaveURL(/\/employee$/);
    });
  });

  test.describe("HR", () => {
    test.use({ storageState: USERS.hr.authFile });

    test("Employee Management lists employees", async ({ page }) => {
      await page.goto("/hr/employees");

      await expect(
        page.getByRole("heading", { level: 1, name: "Employee Management" }),
      ).toBeVisible();
      await expect(page.getByPlaceholder("Search employees...")).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Add Employee" }),
      ).toBeVisible();
      for (const column of [
        "Employee",
        "Employee ID",
        "Department",
        "Designation",
        "Role",
        "Status",
      ]) {
        await expect(
          page.getByRole("columnheader", { name: column, exact: true }),
        ).toBeVisible();
      }
    });
  });

  test.describe("admin", () => {
    test.use({ storageState: USERS.admin.authFile });

    test("Employee Management has search, export and add", async ({ page }) => {
      await page.goto("/admin/employees");

      await expect(
        page.getByRole("heading", { level: 1, name: "Employee Management" }),
      ).toBeVisible();
      await expect(
        page.getByPlaceholder("Search by name, email, or employee ID..."),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: "Export" })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Add Employee" }),
      ).toBeVisible();
    });
  });
});

test.describe("Employee API", () => {
  test("an employee cannot list employees", async () => {
    const api = await apiAs("employee");
    const res = await api.get("/api/employees");

    expect(res.status()).toBe(403);
    await api.dispose();
  });

  test("HR lists employees", async () => {
    const api = await apiAs("hr");
    const res = await api.get("/api/employees");
    const body = (await res.json()) as ApiBody;

    expect(res.status(), JSON.stringify(body)).toBe(200);
    await api.dispose();
  });

  test("creating an employee with a short password is refused", async () => {
    const api = await apiAs("hr");
    const res = await api.post("/api/employees", {
      data: {
        firstName: "Test",
        lastName: "User",
        email: `e2e.${Date.now()}@company.com`,
        password: "short",
        employeeId: "E2E001",
        joiningDate: new Date().toISOString(),
        role: "EMPLOYEE",
      },
    });
    const body = (await res.json()) as ApiBody;

    expect(res.status()).toBe(400);
    expect(body.error?.code).toBe("VALIDATION_ERROR");
    await api.dispose();
  });
});

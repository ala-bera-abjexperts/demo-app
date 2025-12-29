-- Seed data for HRMS database
-- Default password for all users: password123
-- Bcrypt hash: $2a$10$rXK5qN9Z8jZvF3xZXrVzF.8kKqJ0qXqvN1Z5pZ0qZ0qZ0qZ0qZ0qZ

-- Insert Departments
INSERT INTO departments (id, name, description) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Engineering', 'Software development and technical operations'),
  ('22222222-2222-2222-2222-222222222222', 'Human Resources', 'Employee management and recruitment'),
  ('33333333-3333-3333-3333-333333333333', 'Marketing', 'Marketing and brand management'),
  ('44444444-4444-4444-4444-444444444444', 'Sales', 'Sales and business development'),
  ('55555555-5555-5555-5555-555555555555', 'Finance', 'Financial planning and accounting'),
  ('66666666-6666-6666-6666-666666666666', 'Operations', 'Business operations and logistics');

-- Insert Designations
INSERT INTO designations (id, title, description) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Software Engineer', 'Entry-level software development position'),
  ('a2222222-2222-2222-2222-222222222222', 'Senior Software Engineer', 'Senior software development position'),
  ('a3333333-3333-3333-3333-333333333333', 'Tech Lead', 'Technical leadership role'),
  ('a4444444-4444-4444-4444-444444444444', 'Engineering Manager', 'Engineering team management'),
  ('a5555555-5555-5555-5555-555555555555', 'HR Manager', 'Human resources management'),
  ('a6666666-6666-6666-6666-666666666666', 'HR Executive', 'HR operations and coordination'),
  ('a7777777-7777-7777-7777-777777777777', 'Marketing Manager', 'Marketing team management'),
  ('a8888888-8888-8888-8888-888888888888', 'Marketing Executive', 'Marketing campaign execution'),
  ('a9999999-9999-9999-9999-999999999999', 'Sales Manager', 'Sales team management'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sales Executive', 'Business development and sales'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Finance Manager', 'Financial planning and analysis'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Accountant', 'Accounting and bookkeeping'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Operations Manager', 'Operations and logistics management');

-- Insert Users (Password: password123)
-- Admin user
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-000000000001', 'ADMIN001', 'admin@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'System', 'Administrator', '+91-9876543210', 'ADMIN', 'ACTIVE', '11111111-1111-1111-1111-111111111111', 'a4444444-4444-4444-4444-444444444444', '2020-01-01', '1985-05-15');

-- HR users
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-000000000002', 'HR001', 'hr.manager@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Priya', 'Sharma', '+91-9876543211', 'HR', 'ACTIVE', '22222222-2222-2222-2222-222222222222', 'a5555555-5555-5555-5555-555555555555', '2020-03-15', '1988-08-20'),
  ('00000000-0000-0000-0000-000000000003', 'HR002', 'hr.executive@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Rahul', 'Verma', '+91-9876543212', 'HR', 'ACTIVE', '22222222-2222-2222-2222-222222222222', 'a6666666-6666-6666-6666-666666666666', '2021-06-01', '1992-03-10');

-- Engineering employees
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-000000000004', 'ENG001', 'john.doe@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'John', 'Doe', '+91-9876543213', 'EMPLOYEE', 'ACTIVE', '11111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', '2024-01-15', '1995-07-22'),
  ('00000000-0000-0000-0000-000000000005', 'ENG002', 'jane.smith@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Jane', 'Smith', '+91-9876543214', 'EMPLOYEE', 'ACTIVE', '11111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', '2023-08-20', '1993-11-05'),
  ('00000000-0000-0000-0000-000000000006', 'ENG003', 'mike.johnson@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Mike', 'Johnson', '+91-9876543215', 'EMPLOYEE', 'ACTIVE', '11111111-1111-1111-1111-111111111111', 'a3333333-3333-3333-3333-333333333333', '2022-05-10', '1990-02-14'),
  ('00000000-0000-0000-0000-000000000007', 'ENG004', 'sarah.lee@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Sarah', 'Lee', '+91-9876543216', 'EMPLOYEE', 'ACTIVE', '11111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', '2023-04-05', '1994-09-30');

-- Marketing employees
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-000000000008', 'MKT001', 'emily.brown@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Emily', 'Brown', '+91-9876543217', 'EMPLOYEE', 'ACTIVE', '33333333-3333-3333-3333-333333333333', 'a7777777-7777-7777-7777-777777777777', '2023-02-20', '1991-06-18'),
  ('00000000-0000-0000-0000-000000000009', 'MKT002', 'david.wilson@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'David', 'Wilson', '+91-9876543218', 'EMPLOYEE', 'ACTIVE', '33333333-3333-3333-3333-333333333333', 'a8888888-8888-8888-8888-888888888888', '2024-05-12', '1996-01-25');

-- Sales employees
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-00000000000a', 'SAL001', 'tom.anderson@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Tom', 'Anderson', '+91-9876543219', 'EMPLOYEE', 'ACTIVE', '44444444-4444-4444-4444-444444444444', 'a9999999-9999-9999-9999-999999999999', '2023-07-01', '1989-12-12'),
  ('00000000-0000-0000-0000-00000000000b', 'SAL002', 'lisa.martinez@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Lisa', 'Martinez', '+91-9876543220', 'EMPLOYEE', 'ACTIVE', '44444444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2024-03-18', '1997-04-08');

-- Finance employees
INSERT INTO users (id, employee_id, email, password_hash, first_name, last_name, phone, role, status, department_id, designation_id, date_of_joining, date_of_birth) VALUES
  ('00000000-0000-0000-0000-00000000000c', 'FIN001', 'robert.taylor@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Robert', 'Taylor', '+91-9876543221', 'EMPLOYEE', 'ACTIVE', '55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2022-11-08', '1987-10-03'),
  ('00000000-0000-0000-0000-00000000000d', 'FIN002', 'maria.garcia@company.com', '$2a$12$iGGOsl4/HtkkGVP4HwB/aO9/os0zgiKUnPgUkm8BDiiYCN8WBBete', 'Maria', 'Garcia', '+91-9876543222', 'EMPLOYEE', 'ACTIVE', '55555555-5555-5555-5555-555555555555', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '2024-02-14', '1995-08-27');

-- Initialize leave balances for 2025
INSERT INTO leave_balances (user_id, year, paid_leaves_allocated, paid_leaves_used, sick_leaves_allocated, sick_leaves_used, casual_leaves_allocated, casual_leaves_used)
SELECT
  id,
  2025,
  12, -- paid leaves allocated
  CASE
    WHEN RANDOM() < 0.3 THEN FLOOR(RANDOM() * 3)::INTEGER -- 0-2 days used
    ELSE 0
  END,
  10, -- sick leaves allocated
  CASE
    WHEN RANDOM() < 0.2 THEN FLOOR(RANDOM() * 2)::INTEGER -- 0-1 days used
    ELSE 0
  END,
  8, -- casual leaves allocated
  CASE
    WHEN RANDOM() < 0.4 THEN FLOOR(RANDOM() * 2)::INTEGER -- 0-1 days used
    ELSE 0
  END
FROM users WHERE role = 'EMPLOYEE';

-- Insert Holidays for 2025
INSERT INTO holidays (name, date, type, year, description) VALUES
  ('New Year''s Day', '2025-01-01', 'MANDATORY', 2025, 'New Year celebration'),
  ('Republic Day', '2025-01-26', 'MANDATORY', 2025, 'Indian Republic Day'),
  ('Holi', '2025-03-14', 'MANDATORY', 2025, 'Festival of colors'),
  ('Good Friday', '2025-04-18', 'OPTIONAL', 2025, 'Christian holiday'),
  ('Eid ul-Fitr', '2025-04-01', 'OPTIONAL', 2025, 'Islamic festival'),
  ('May Day', '2025-05-01', 'MANDATORY', 2025, 'International Workers'' Day'),
  ('Independence Day', '2025-08-15', 'MANDATORY', 2025, 'Indian Independence Day'),
  ('Janmashtami', '2025-08-16', 'OPTIONAL', 2025, 'Krishna''s birthday'),
  ('Gandhi Jayanti', '2025-10-02', 'MANDATORY', 2025, 'Mahatma Gandhi''s birthday'),
  ('Dussehra', '2025-10-02', 'OPTIONAL', 2025, 'Hindu festival'),
  ('Diwali', '2025-10-20', 'MANDATORY', 2025, 'Festival of lights'),
  ('Diwali Holiday', '2025-10-21', 'MANDATORY', 2025, 'Diwali extended holiday'),
  ('Christmas Eve', '2025-12-24', 'OPTIONAL', 2025, 'Christmas celebration eve'),
  ('Christmas', '2025-12-25', 'MANDATORY', 2025, 'Christmas Day');

-- Insert recent attendance records (last 30 days)
DO $$
DECLARE
  emp RECORD;
  current_date DATE := CURRENT_DATE;
  attendance_date DATE;
  check_in TIMESTAMP;
  check_out TIMESTAMP;
  is_weekend BOOLEAN;
  is_holiday BOOLEAN;
BEGIN
  FOR emp IN SELECT id FROM users WHERE role IN ('EMPLOYEE', 'HR', 'ADMIN') AND status = 'ACTIVE'
  LOOP
    FOR i IN 0..29 LOOP
      attendance_date := current_date - i;

      -- Check if weekend (Saturday or Sunday)
      is_weekend := EXTRACT(DOW FROM attendance_date) IN (0, 6);

      -- Check if holiday
      SELECT EXISTS(SELECT 1 FROM holidays WHERE date = attendance_date) INTO is_holiday;

      -- Skip weekends and holidays
      IF NOT is_weekend AND NOT is_holiday THEN
        -- 90% attendance rate
        IF RANDOM() < 0.9 THEN
          -- Random check-in time between 8:30 AM and 10:00 AM
          check_in := attendance_date + TIME '08:30:00' + (RANDOM() * INTERVAL '90 minutes');

          -- Random check-out time between 5:30 PM and 7:30 PM
          check_out := attendance_date + TIME '17:30:00' + (RANDOM() * INTERVAL '120 minutes');

          INSERT INTO attendance (
            user_id,
            date,
            check_in_time,
            check_out_time,
            work_hours,
            is_late,
            is_present
          ) VALUES (
            emp.id,
            attendance_date,
            check_in,
            check_out,
            EXTRACT(EPOCH FROM (check_out - check_in)) / 3600,
            EXTRACT(HOUR FROM check_in) > 9 OR (EXTRACT(HOUR FROM check_in) = 9 AND EXTRACT(MINUTE FROM check_in) > 15),
            TRUE
          );
        END IF;
      END IF;
    END LOOP;
  END LOOP;
END $$;

-- Insert some leave requests with various statuses
INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, total_days, reason, status, approved_by, approved_at)
VALUES
  -- Approved leaves
  ('00000000-0000-0000-0000-000000000004', 'PAID_LEAVE', '2025-01-20', '2025-01-22', 3, 'Family vacation', 'APPROVED', '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '5 days'),
  ('00000000-0000-0000-0000-000000000005', 'SICK_LEAVE', '2024-12-20', '2024-12-21', 2, 'Medical checkup', 'APPROVED', '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '10 days'),
  ('00000000-0000-0000-0000-000000000008', 'CASUAL_LEAVE', '2025-01-10', '2025-01-10', 1, 'Personal work', 'APPROVED', '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '20 days'),

  -- Pending leaves
  ('00000000-0000-0000-0000-000000000006', 'PAID_LEAVE', '2025-02-10', '2025-02-14', 5, 'Wedding to attend', 'PENDING', NULL, NULL),
  ('00000000-0000-0000-0000-000000000007', 'SICK_LEAVE', '2025-01-30', '2025-01-31', 2, 'Medical appointment', 'PENDING', NULL, NULL),
  ('00000000-0000-0000-0000-000000000009', 'CASUAL_LEAVE', '2025-02-05', '2025-02-05', 1, 'Personal errands', 'PENDING', NULL, NULL),

  -- Rejected leave
  ('00000000-0000-0000-0000-00000000000a', 'PAID_LEAVE', '2024-12-26', '2024-12-30', 5, 'Year-end vacation', 'REJECTED', '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '30 days');

-- Update rejection reason for rejected leave
UPDATE leave_requests
SET rejection_reason = 'Peak season - team understaffed'
WHERE status = 'REJECTED';

-- Show summary
DO $$
BEGIN
  RAISE NOTICE 'Database seeded successfully!';
  RAISE NOTICE 'Total Departments: %', (SELECT COUNT(*) FROM departments);
  RAISE NOTICE 'Total Designations: %', (SELECT COUNT(*) FROM designations);
  RAISE NOTICE 'Total Users: %', (SELECT COUNT(*) FROM users);
  RAISE NOTICE 'Total Attendance Records: %', (SELECT COUNT(*) FROM attendance);
  RAISE NOTICE 'Total Leave Requests: %', (SELECT COUNT(*) FROM leave_requests);
  RAISE NOTICE 'Total Holidays: %', (SELECT COUNT(*) FROM holidays);
  RAISE NOTICE '';
  RAISE NOTICE 'Login credentials (all users):';
  RAISE NOTICE 'Password: password123';
  RAISE NOTICE '';
  RAISE NOTICE 'Sample users:';
  RAISE NOTICE 'Admin: admin@company.com';
  RAISE NOTICE 'HR: hr.manager@company.com';
  RAISE NOTICE 'Employee: john.doe@company.com';
END $$;

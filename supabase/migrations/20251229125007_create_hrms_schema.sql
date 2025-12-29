/* ===============================
   ENABLE EXTENSIONS
================================ */
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

/* ===============================
   ENUM TYPES
================================ */
CREATE TYPE user_role AS ENUM ('ADMIN', 'HR', 'EMPLOYEE');
CREATE TYPE leave_type AS ENUM ('PAID_LEAVE', 'SICK_LEAVE', 'CASUAL_LEAVE', 'UNPAID_LEAVE');
CREATE TYPE leave_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
CREATE TYPE holiday_type AS ENUM ('MANDATORY', 'OPTIONAL');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

/* ===============================
   TABLES
================================ */
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE designations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role user_role DEFAULT 'EMPLOYEE',
  status user_status DEFAULT 'ACTIVE',
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  designation_id UUID REFERENCES designations(id) ON DELETE SET NULL,
  date_of_joining DATE NOT NULL,
  date_of_birth DATE,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100) DEFAULT 'India',
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  profile_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE leave_balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  year INT NOT NULL,
  paid_leaves_allocated INT DEFAULT 12,
  paid_leaves_used INT DEFAULT 0,
  sick_leaves_allocated INT DEFAULT 10,
  sick_leaves_used INT DEFAULT 0,
  casual_leaves_allocated INT DEFAULT 8,
  casual_leaves_used INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, year)
);

CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  work_hours DECIMAL(5,2),
  is_late BOOLEAN DEFAULT FALSE,
  is_present BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, date)
);

CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  leave_type leave_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days INT NOT NULL,
  reason TEXT NOT NULL,
  status leave_status DEFAULT 'PENDING',
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DROP TABLE IF EXISTS holidays CASCADE;

CREATE TABLE holidays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  type holiday_type DEFAULT 'MANDATORY',
  description TEXT,
  year INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (date, name)
);

CREATE TABLE company_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

/* ===============================
   UPDATED_AT TRIGGER
================================ */
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

/* ===============================
   RLS ENABLE
================================ */
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE designations ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;

/* ===============================
   ROLE HELPER
================================ */
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS user_role
LANGUAGE sql STABLE AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$;

/* ===============================
   POLICIES
================================ */

/* USERS */
CREATE POLICY "read own user"
ON users FOR SELECT
USING (id = auth.uid());

CREATE POLICY "update own user"
ON users FOR UPDATE
USING (id = auth.uid());

CREATE POLICY "hr admin read users"
ON users FOR SELECT
USING (current_user_role() IN ('HR','ADMIN'));

/* ATTENDANCE */
CREATE POLICY "read own attendance"
ON attendance FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "insert own attendance"
ON attendance FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "hr admin attendance"
ON attendance FOR ALL
USING (current_user_role() IN ('HR','ADMIN'));

/* LEAVE REQUESTS */
CREATE POLICY "read own leave"
ON leave_requests FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "create own leave"
ON leave_requests FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "hr admin approve leave"
ON leave_requests FOR UPDATE
USING (current_user_role() IN ('HR','ADMIN'));

/* LEAVE BALANCE */
CREATE POLICY "read own balance"
ON leave_balances FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "hr admin balance"
ON leave_balances FOR ALL
USING (current_user_role() IN ('HR','ADMIN'));

/* HOLIDAYS */
CREATE POLICY "read holidays"
ON holidays FOR SELECT
USING (true);

CREATE POLICY "admin manage holidays"
ON holidays FOR ALL
USING (current_user_role() = 'ADMIN');

/* DEPARTMENTS & DESIGNATIONS */
CREATE POLICY "read departments"
ON departments FOR SELECT
USING (true);

CREATE POLICY "admin manage departments"
ON departments FOR ALL
USING (current_user_role() = 'ADMIN');

CREATE POLICY "read designations"
ON designations FOR SELECT
USING (true);

CREATE POLICY "admin manage designations"
ON designations FOR ALL
USING (current_user_role() = 'ADMIN');

/* COMPANY SETTINGS */
CREATE POLICY "admin only settings"
ON company_settings FOR ALL
USING (current_user_role() = 'ADMIN');
